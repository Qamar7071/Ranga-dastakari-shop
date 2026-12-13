import { Mail, Phone, MapPin, Clock, Send, CheckCircle2 } from 'lucide-react'
import { InstagramIcon, FacebookIcon, TikTokIcon } from '../../components/brand/SocialIcons'
import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Input, Textarea, Select } from '../../components/ui/Field'
import { WhatsAppButton } from '../../components/orders/WhatsAppButton'
import { useForm } from '../../hooks/useForm'
import { useSettings } from '../../context/SettingsContext'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { rules, friendlyFirebaseError } from '../../utils/validation'
import { sendMessage } from '../../services/messageService'
import { CONTACT_SUBJECTS } from '../../utils/constants'

export default function Contact() {
  useDocumentTitle('Contact')
  const { store } = useSettings()
  const { profile, user } = useAuth()
  const { toast } = useToast()
  const [sent, setSent] = useState(false)
  const form = useForm(
    { name: profile?.name || '', email: user?.email || '', phone: profile?.phone || '', subject: CONTACT_SUBJECTS[0], message: '' },
    {
      name: [rules.required('Please tell us your name.'), rules.max(80)],
      email: [rules.required('Please enter your email.'), rules.email()],
      phone: [rules.phone()],
      subject: [rules.required()],
      message: [rules.required('Please write a message.'), rules.min(10, 'Please write at least 10 characters.'), rules.max(2000)],
    },
  )

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await sendMessage(values)
      setSent(true)
      form.reset({ ...values, message: '' })
      toast({ title: 'Message sent', description: 'We will get back to you soon.' })
    } catch (err) {
      toast({ title: 'Could not send your message', description: friendlyFirebaseError(err), tone: 'error' })
    }
  })

  const info = [
    store.email && { icon: Mail, label: 'Email', value: store.email, href: `mailto:${store.email}` },
    store.phone && { icon: Phone, label: 'Phone', value: store.phone, href: `tel:${store.phone}` },
    (store.address || store.city) && { icon: MapPin, label: 'Studio', value: [store.address, store.city].filter(Boolean).join(', ') },
    store.hours && { icon: Clock, label: 'Hours', value: store.hours },
  ].filter(Boolean)

  return (
    <div className="container-x pt-10 sm:pt-14">
      <header className="max-w-3xl">
        <p className="eyebrow mb-3">Contact</p>
        <h1 className="display text-5xl sm:text-7xl">Let's <span className="accent text-terracotta-dark">talk</span> yarn</h1>
        <p className="mt-4 text-lg muted">Questions about an order, a custom idea or a bulk order for an event? Send a message or chat on WhatsApp.</p>
      </header>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <form onSubmit={onSubmit} noValidate className="card-surface space-y-5 p-6 sm:p-8" aria-label="Contact form">
          {sent && (
            <p className="flex items-center gap-2 rounded-xl bg-sage-tint px-4 py-3 text-sm font-semibold" role="status">
              <CheckCircle2 className="size-5" /> Thank you! Your message has reached us.
            </p>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Your name" required autoComplete="name" {...form.bind('name')} />
            <Input label="Email" type="email" required autoComplete="email" {...form.bind('email')} />
            <Input label="Phone" type="tel" autoComplete="tel" placeholder="03XX XXXXXXX" hint="Optional, for a quicker reply" {...form.bind('phone')} />
            <Select label="Subject" options={CONTACT_SUBJECTS} {...form.bind('subject')} />
          </div>
          <Textarea label="Message" required rows={6} {...form.bind('message')} />
          <Button type="submit" size="lg" icon={Send} loading={form.submitting}>Send message</Button>
        </form>

        <aside className="space-y-6">
          <div className="rounded-[var(--radius-card)] bg-chocolate p-6 text-cream sm:p-8">
            <h2 className="display text-3xl">Fastest reply</h2>
            <p className="mt-2 text-sm text-cream/95">Chat with us on WhatsApp for order updates and quick questions.</p>
            <WhatsAppButton className="mt-5" phone={store.whatsapp} text={`Assalam o Alaikum! I have a question about ${store.name || 'Rang-o-Dastakari'}.`} />
          </div>
          {info.length > 0 && (
            <ul className="card-surface divide-y divide-cream p-2">
              {info.map(({ icon: Icon, label, value, href }) => (
                <li key={label} className="flex items-center gap-4 p-4">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-cream text-terracotta-dark"><Icon className="size-[18px]" aria-hidden /></span>
                  <span className="min-w-0 text-sm">
                    <span className="block muted">{label}</span>
                    {href ? <a href={href} className="break-words font-semibold hover:underline">{value}</a> : <span className="font-semibold">{value}</span>}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {(store.socials?.instagram || store.socials?.facebook) && (
            <div className="flex gap-3">
              {store.socials.instagram && <Button href={store.socials.instagram} variant="secondary" icon={InstagramIcon}>Instagram</Button>}
              {store.socials.facebook && <Button href={store.socials.facebook} variant="secondary" icon={FacebookIcon}>Facebook</Button>}
              {store.socials.tiktok && <Button href={store.socials.tiktok} variant="secondary" icon={TikTokIcon}>TikTok</Button>}
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
