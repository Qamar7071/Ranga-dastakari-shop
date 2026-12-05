import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin, MessageCircle } from 'lucide-react'
import { InstagramIcon, FacebookIcon, TikTokIcon } from '../common/SocialIcons'
import { Logo } from '../common/Logo'
import { useSettings } from '../../context/SettingsContext'
import { waLink } from '../../utils/whatsapp'

const COLS = [
  { title: 'Shop', links: [['All products', '/shop'], ['Baby wear', '/shop?category=baby-wear'], ['Name & personalised', '/shop?category=name-pieces'], ['Gift Finder', '/gifts'], ['Design your own', '/customize']] },
  { title: 'Help', links: [['Track my order', '/account/orders'], ['Contact us', '/contact'], ['My account', '/account'], ['Wishlist', '/account/wishlist']] },
  { title: 'About', links: [['Our story', '/about'], ['How it works', '/#how-it-works'], ['Why handmade', '/about#values']] },
]

export function Footer() {
  const { store } = useSettings()
  const socials = [
    store.socials?.instagram && { href: store.socials.instagram, label: 'Instagram', Icon: InstagramIcon },
    store.socials?.facebook && { href: store.socials.facebook, label: 'Facebook', Icon: FacebookIcon },
    store.socials?.tiktok && { href: store.socials.tiktok, label: 'TikTok', Icon: TikTokIcon },
  ].filter(Boolean)
  const wa = waLink(store.whatsapp, 'Assalam o Alaikum! I have a question about Rang-o-Dastakari.')

  return (
    <footer className="mt-24 bg-ink text-cream">
      <div className="container-x grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/90">
            Handmade crochet pieces, designed with you and made stitch by stitch in Pakistan. Every order is made by hand,
            so every piece is a little different.
          </p>
          <div className="mt-6 space-y-2 text-sm text-cream/90">
            {store.email && <a href={`mailto:${store.email}`} className="flex items-center gap-2 hover:text-cream"><Mail className="size-4" />{store.email}</a>}
            {store.phone && <a href={`tel:${store.phone}`} className="flex items-center gap-2 hover:text-cream"><Phone className="size-4" />{store.phone}</a>}
            {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-cream"><MessageCircle className="size-4" />WhatsApp us</a>}
            {(store.city || store.address) && <p className="flex items-center gap-2"><MapPin className="size-4" />{[store.address, store.city].filter(Boolean).join(', ')}</p>}
          </div>
          {socials.length > 0 && (
            <div className="mt-6 flex gap-2">
              {socials.map(({ href, label, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="flex size-10 items-center justify-center rounded-full bg-cream/10 transition-colors hover:bg-terracotta">
                  <Icon className="size-[18px]" />
                </a>
              ))}
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {COLS.map((c) => (
            <div key={c.title}>
              <h3 className="display text-lg tracking-wider text-cream">{c.title}</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-cream/90">
                {c.links.map(([label, to]) => (
                  <li key={label}><Link to={to} className="link-underline hover:text-cream">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-cream/90 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {store.name}. Handmade with love in Pakistan.</p>
          <p>
            Cash on Delivery · WhatsApp confirmation · Prices in PKR ·{' '}
            <Link to="/admin/login" className="font-semibold underline-offset-4 hover:underline">Owner login</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
