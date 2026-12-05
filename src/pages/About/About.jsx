import { useRef } from 'react'
import { HandHeart, Leaf, ShieldCheck, Palette, Mail, MessageCircle } from 'lucide-react'
import { Button } from '../../components/common/Button'
import { SectionHeading } from '../../components/common/SectionHeading'
import { WhatsAppButton } from '../../components/orders/WhatsAppButton'
import { useSettings } from '../../context/SettingsContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { useReveal } from '../../hooks/useMotion'

const PROCESS = [
  { img: '/demo/freeform-mandala-process.webp', title: 'Choosing the yarn', text: 'We match soft, durable yarn to your colours and the way the piece will be used.' },
  { img: '/demo/blue-scallop-frock.webp', title: 'Planning the pattern', text: 'Sizes, stitches and details are planned around your order, not a factory template.' },
  { img: '/demo/sunflower-pot.webp', title: 'Stitch by stitch', text: 'Each piece is crocheted by hand. A frock takes days; wall art can take weeks.' },
  { img: '/demo/name-sweaters.webp', title: 'Finishing & checking', text: 'Ends woven in, shape set, quality checked twice, then wrapped with a care card.' },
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
  const scope = useRef(null)
  useReveal(scope, [])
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
          <span lang="ur" className="font-serif text-ink">رنگ و دستکاری</span>, Rang-o-Dastakari, means “colour and handcraft”. It is a small crochet studio making
          baby wear, toys, name pieces, flowers and wall art. Every piece is made by hand, for one person, with care.
        </p>
      </section>

      <div className="container-x mt-14">
        <div data-reveal="clip" className="aspect-[16/9] overflow-hidden rounded-[2rem] bg-beige sm:aspect-[21/9]">
          <img src="/demo/landscape-wall-art.webp" alt="Crochet landscape wall art" className="h-full w-full object-cover" />
        </div>
      </div>

      <section className="container-x mt-24 grid gap-10 lg:grid-cols-[1fr_1.2fr]" aria-labelledby="story-title">
        <SectionHeading eyebrow="Our story" title="One hook," id="story-title" accent="many stories" />
        <div className="space-y-5 text-lg leading-relaxed muted" data-reveal="fade">
          <p>It started at home with a single hook and a basket of leftover yarn. Friends asked for a frock for a first Eid, then a name garland for a nursery, then a bouquet that would never wilt.</p>
          <p>Today Rang-o-Dastakari makes pieces for families across Pakistan. We still work the same way: we listen first, plan the piece with you, and make it slowly and properly.</p>
          <p>Because everything is handmade, no two pieces are exactly alike. We think that is the point.</p>
        </div>
      </section>

      <section className="mt-24 bg-beige py-20" aria-labelledby="process-title">
        <div className="container-x">
          <SectionHeading eyebrow="Creative process" title="How a piece" id="process-title" accent="comes to life" className="mb-12" />
          <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" data-reveal="stagger">
            {PROCESS.map((p, i) => (
              <li key={p.title}>
                <div className="aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] bg-cream"><img src={p.img} alt="" className="h-full w-full object-cover" loading="lazy" /></div>
                <p className="display mt-5 text-5xl text-terracotta">0{i + 1}</p>
                <h3 className="display mt-1 text-2xl">{p.title}</h3>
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
        <div className="flex flex-col gap-6 rounded-[2rem] bg-ink p-8 text-cream sm:p-12 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 id="contact-strip" className="display text-4xl sm:text-5xl">Have an idea? Let's make it.</h2>
            <p className="mt-2 text-cream/90">Tell us what you have in mind. We usually reply within a day.</p>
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
