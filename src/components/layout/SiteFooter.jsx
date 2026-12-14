import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin, MessageCircle } from 'lucide-react'
import { InstagramIcon, FacebookIcon, TikTokIcon } from '../brand/SocialIcons'
import { Logo } from '../brand/Logo'
import { useSettings } from '../../context/SettingsContext'
import { shopPaymentShort } from '../../utils/payment'
import { useCatalog } from '../../context/CatalogContext'
import { waLink } from '../../utils/whatsapp'

/** Every link here goes to a page that exists. */
export function SiteFooter() {
  const { store, payments } = useSettings()
  const { categories } = useCatalog()
  const socials = [
    store.socials?.instagram && { href: store.socials.instagram, label: 'Instagram', Icon: InstagramIcon },
    store.socials?.facebook && { href: store.socials.facebook, label: 'Facebook', Icon: FacebookIcon },
    store.socials?.tiktok && { href: store.socials.tiktok, label: 'TikTok', Icon: TikTokIcon },
  ].filter(Boolean)
  const wa = waLink(store.whatsapp, `Assalam o Alaikum! I have a question about ${store.name || 'Rang-o-Dastakari'}.`)

  const cols = [
    { title: 'Shop', links: [['All products', '/shop'], ...categories.slice(0, 3).map((c) => [c.name, `/shop?category=${c.slug}`]), ['Customize a piece', '/customize']] },
    { title: 'Your account', links: [['Sign in', '/login'], ['Create an account', '/register'], ['My orders', '/account/orders'], ['Wishlist', '/account/wishlist']] },
    { title: 'Rang-o-Dastakari', links: [['About', '/about'], ['Contact', '/contact'], ['Gift finder', '/gifts']] },
  ]

  return (
    <footer className="mt-24 border-t border-line bg-cream">
      <div className="container-x grid gap-12 py-16 lg:grid-cols-[1.2fr_2fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            Handmade crochet, made with love and customized with you, stitch by stitch.
          </p>
          <div className="mt-6 space-y-2.5 text-sm">
            {store.email && <a href={`mailto:${store.email}`} className="flex items-center gap-2.5 hover:text-terracotta-dark"><Mail className="size-4 text-terracotta" aria-hidden />{store.email}</a>}
            {store.phone && <a href={`tel:${store.phone}`} className="flex items-center gap-2.5 hover:text-terracotta-dark"><Phone className="size-4 text-terracotta" aria-hidden />{store.phone}</a>}
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-terracotta-dark"><MessageCircle className="size-4 text-terracotta" aria-hidden />WhatsApp</a>}
            {(store.city || store.address) && <p className="flex items-center gap-2.5"><MapPin className="size-4 text-terracotta" aria-hidden />{[store.address, store.city].filter(Boolean).join(', ')}</p>}
          </div>
          {socials.length > 0 && (
            <div className="mt-6 flex gap-2">
              {socials.map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex size-10 items-center justify-center rounded-full border border-line bg-white transition-colors hover:border-chocolate/40">
                  <Icon className="size-[18px]" />
                </a>
              ))}
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {cols.map((c) => (
            <div key={c.title}>
              <h2 className="text-sm font-semibold">{c.title}</h2>
              <ul className="mt-3 space-y-0.5 text-sm text-muted">
                {c.links.map(([label, to]) => (
                  <li key={label}><Link to={to} className="inline-flex min-h-8 items-center hover:text-chocolate hover:underline">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {store.name || 'Rang-o-Dastakari'}. Handmade with love, designed by you.</p>
          <p>
            {shopPaymentShort(payments)} · Prices in PKR ·{' '}
            <Link to="/admin/login" className="-my-2 inline-block py-2 font-medium text-chocolate hover:underline">Admin login</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
