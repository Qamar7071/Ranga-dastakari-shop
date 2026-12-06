import { useLayoutEffect, useRef } from 'react'
import { MousePointerClick, Palette, Scissors, PackageCheck } from 'lucide-react'
import { gsap, prefersReducedMotion } from '../../hooks/useMotion'

const STEPS = [
  { n: '01', icon: MousePointerClick, title: 'Choose a piece', text: 'Browse frocks, amigurumi, name pieces and gifts. Start from something you love.' },
  { n: '02', icon: Palette, title: 'Make it yours', text: 'Pick colours and size, add a name, upload a reference photo. Your estimate updates as you go.' },
  { n: '03', icon: Scissors, title: 'We craft it by hand', text: 'We confirm the final price on WhatsApp, then design, crochet and quality-check your piece.' },
  { n: '04', icon: PackageCheck, title: 'Delivered to your door', text: 'Track every step from your account. Pay cash when it arrives, anywhere in Pakistan.' },
]

/** Desktop: the section pins and the steps slide sideways as you scroll. Mobile: a simple stack. */
export function HowItWorks() {
  const section = useRef(null)
  const pinned = useRef(null)
  const track = useRef(null)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined
    const mm = gsap.matchMedia()
    mm.add('(min-width: 1024px)', () => {
      const distance = () => track.current.scrollWidth - track.current.parentElement.clientWidth
      gsap.to(track.current, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinned.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          // Pin the inner wrapper, not the <section>: GSAP wraps the pinned node in a
          // spacer, and React must still find the section as a direct child of <main>.
          pin: pinned.current,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={section} id="how-it-works" className="bg-ink text-cream" aria-labelledby="how-title">
      <div ref={pinned} className="overflow-hidden py-20 lg:flex lg:min-h-screen lg:items-center lg:py-0">
      <div className="container-x lg:flex lg:items-center lg:gap-16">
        <div className="mb-10 shrink-0 lg:mb-0 lg:w-[340px]">
          <p className="eyebrow !text-lilac-light">How it works</p>
          <h2 id="how-title" className="display mt-3 text-5xl sm:text-6xl">
            From idea to <span className="accent text-lilac-light">doorstep</span>
          </h2>
          <p className="mt-4 text-cream/95">Four simple steps. You stay in the loop the whole way.</p>
        </div>
        <div className="min-w-0 flex-1 lg:overflow-hidden lg:py-4 lg:[mask-image:linear-gradient(to_right,transparent,#000_4%,#000_96%,transparent)]">
          <ol ref={track} className="grid gap-5 sm:grid-cols-2 lg:flex lg:w-max lg:gap-6">
            {STEPS.map(({ n, icon: Icon, title, text }) => (
              <li key={n} className="flex flex-col justify-between rounded-[1.75rem] bg-cream/[0.06] p-7 ring-1 ring-cream/10 lg:h-[420px] lg:w-[360px]">
                <div className="flex items-start justify-between">
                  <span className="display text-7xl text-lilac-light">{n}</span>
                  <span className="flex size-14 items-center justify-center rounded-full bg-cream text-ink"><Icon className="size-6" aria-hidden /></span>
                </div>
                <div className="mt-10">
                  <h3 className="display text-3xl">{title}</h3>
                  <p className="mt-3 text-cream/95">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
      </div>
    </section>
  )
}
