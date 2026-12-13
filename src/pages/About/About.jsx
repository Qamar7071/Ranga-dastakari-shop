import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { HandHeart, Leaf, ShieldCheck, Palette, Mail, MessageCircle } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { SectionHeading } from '../../components/ui/SectionHeading'
import { WhatsAppButton } from '../../components/orders/WhatsAppButton'
import { useSettings } from '../../context/SettingsContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useReveal } from '../../hooks/useMotion'
import { useShopPhotos } from '../../hooks/useShopPhotos'
import { SampleBadge } from '../../components/ui/Badge'
import { StitchPattern } from '../../components/brand/StitchPattern'

const PROCESS = [
  { title: 'Choosing the yarn', text: 'We match soft, durable yarn to your colours and the way the piece will be used.' },
  { title: 'Planning the pattern', text: 'Sizes, stitches and details are planned around your order, not a factory template.' },
  { title: 'Stitch by stitch', text: 'Each piece is crocheted by hand. A frock takes days; wall art can take weeks.' },
  { title: 'Finishing & checking', text: 'Ends woven in, shape set, quality checked twice, then wrapped with a care card.' },
]

const VALUES = [
  { icon: HandHeart, title: 'Handmade, always', text: 'Nothing is machine made. You can feel the difference in every stitch.' },
  { icon: Palette, title: 'Designed with you', text: 'Your colours, your names, your ideas. We guide you, you decide.' },
  { icon: Leaf, title: 'Gentle on skin', text: 'Baby pieces use soft milk cotton. We tell you exactly what goes into each item.' },
  { icon: ShieldCheck, title: 'Honest pricing', text: 'You see an estimate before you order and confirm the final price before we start.' },
]

export default function About() {
  useDocumentTitle('About us')
  const { store } = useSettings()
  const { photos } = useShopPhotos()
  const scope = useRef(null)
  // Run again once the photos arrive, so the photo row is revealed too.
  useReveal(scope, [photos.length > 0])
  return (
    <div ref={scope}>
      <section className="container-x grid items-end gap-10 pt-12 lg:grid-cols-2 lg:pt-16">
        <div>
          <p className="eyebrow mb-4">About us</p>
          <h1 className="display text-6xl sm:text-8xl" data-reveal="lines">
            Colour & <span className="accent text-terracotta-dark">handcraft</span>
          </h1>
        </div>
        <p className="max-w-xl text-lg leading-relaxed muted" data-reveal="fade">
          <bdi lang="ur" dir="rtl" className="text-chocolate">رنگ و دستکاری</bdi>, Rang-o-Dastakari, means “colour and handcraft”. It is a small crochet studio making
          baby wear, toys, name pieces, flowers and wall art. Every piece is made by hand, for one person, with care.
        </p>
      </section>

      {/* A staggered row of the shop's own pieces (live from the catalogue). */}
      <div className="container-x mt-14">
        {photos.length > 0 ? (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-5" data-reveal="stagger">
            {photos.slice(0, 4).map((p, i) => (
              <li key={p.url} className={i % 2 ? 'sm:mt-12' : ''}>
                <Link to={`/product/${p.slug}`} className="group relative block aspect-[3/4] overflow-hidden rounded-[var(--radius-card)] bg-cream">
                  <img src={p.url} alt={p.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04]" />
                  {p.isDemo && <SampleBadge className="absolute left-2.5 top-2.5" />}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="relative h-56 overflow-hidden rounded-[2rem] bg-chocolate sm:h-72"><StitchPattern className="text-ivory/10" /></div>
        )}
      </div>

      <section className="container-x mt-24 grid gap-10 lg:grid-cols-[1fr_1.2fr]" aria-labelledby="story-title">
        <SectionHeading eyebrow="Our story" title="One hook," id="story-title" accent="many stories" />
        <div className="space-y-5 text-lg leading-relaxed muted" data-reveal="fade">
          <p>It started at home with a single hook and a basket of leftover yarn. Friends asked for a frock for a first Eid, then a name garland for a nursery, then a bouquet that would never wilt.</p>
          <p>Today Rang-o-Dastakari makes pieces for families across Pakistan. We still work the same way: we listen first, plan the piece with you, and make it slowly and properly.</p>
          <p>Because everything is handmade, no two pieces are exactly alike. We think that is the point.</p>
        </div>
      </section>

      <section className="mt-24 bg-cream py-20" aria-labelledby="process-title">
        <div className="container-x">
          <SectionHeading eyebrow="Creative process" title="How a piece" id="process-title" accent="comes to life" className="mb-12" />
          <ol className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4" data-reveal="stagger">
            {PROCESS.map((p, i) => (
              <li key={p.title} className="border-t border-chocolate/15 py-7">
                <p className="display text-[2.5rem] leading-none text-terracotta-dark" aria-hidden>0{i + 1}</p>
                <h3 className="display mt-4 text-h3">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed muted">{p.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="values" className="container-x mt-24 scroll-mt-28" aria-labelledby="values-title">
        <SectionHeading eyebrow="Brand values & quality" title="What we" id="values-title" accent="stand for" className="mb-12" />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" data-reveal="stagger">
          {VALUES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="card-surface p-6">
              <Icon className="size-7 text-terracotta-dark" aria-hidden />
              <h3 className="display mt-5 text-2xl">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed muted">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="container-x mt-24" aria-labelledby="contact-strip">
        <div className="flex flex-col gap-6 rounded-[2rem] bg-chocolate p-8 text-cream sm:p-12 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 id="contact-strip" className="display text-4xl sm:text-5xl">Have an idea? Let's make it.</h2>
            <p className="mt-2 text-cream/95">Tell us what you have in mind. We usually reply within a day.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <WhatsAppButton phone={store.whatsapp} text="Assalam o Alaikum! I have an idea for a custom piece." />
            <Button to="/contact" variant="outlineLight" icon={store.email ? Mail : MessageCircle}>Contact us</Button>
          </div>
        </div>
      </section>
    </div>
  )
}
