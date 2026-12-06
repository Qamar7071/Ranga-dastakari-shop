import { useLayoutEffect, useRef } from 'react'
import { ArrowRight, Sparkles, Truck, MessageCircle, BadgeCheck } from 'lucide-react'
import { Button } from '../../components/common/Button'
import { gsap, SplitText, prefersReducedMotion, useMagnetic } from '../../hooks/useMotion'
import { introDelay } from '../../components/layout/Preloader'
import { HERO_IMAGES } from '../../utils/constants'

const TILE_LAYOUT = [
  'left-[31%] top-[2%] w-[38%] h-[60%] rotate-[-2deg] z-20',
  'left-0 top-[16%] w-[33%] h-[42%] rotate-[3deg] z-10',
  'right-0 top-[6%] w-[29%] h-[40%] rotate-[4deg] z-10',
  'left-[6%] bottom-[2%] w-[34%] h-[38%] rotate-[-4deg] z-30',
  'right-[3%] bottom-[5%] w-[42%] h-[35%] rotate-[2deg] z-20',
]
const TILE_SPEED = [0.15, 0.35, 0.25, 0.45, 0.3]

function SpinningBadge() {
  return (
    <div className="relative h-full w-full" aria-hidden>
      <svg viewBox="0 0 120 120" className="h-full w-full animate-[spin_18s_linear_infinite] motion-reduce:animate-none">
        <defs>
          <path id="badge-circle" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
        </defs>
        <circle cx="60" cy="60" r="58" className="fill-lilac" />
        <text className="fill-ink-dark" fontSize="11.5" fontWeight="700" letterSpacing="3.2">
          <textPath href="#badge-circle">DESIGN IT YOUR WAY • HANDMADE •</textPath>
        </text>
      </svg>
      <Sparkles className="absolute left-1/2 top-1/2 size-7 -translate-x-1/2 -translate-y-1/2 text-ink-dark" />
    </div>
  )
}

export function Hero() {
  const root = useRef(null)
  const shopBtn = useRef(null)
  const customBtn = useRef(null)
  useMagnetic(shopBtn)
  useMagnetic(customBtn)

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return undefined
    let split
    const ctx = gsap.context(() => {
      split = SplitText.create('[data-hero-title]', { type: 'lines', mask: 'lines' })
      const tl = gsap.timeline({ delay: introDelay() + 0.1 })
      tl.from(split.lines, { yPercent: 115, duration: 1.2, ease: 'expo.out', stagger: 0.1 })
        .from('[data-hero-fade]', { y: 24, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 }, '-=0.8')
        .from('[data-hero-tile]', { clipPath: 'inset(100% 0 0 0 round 24px)', duration: 1.3, ease: 'expo.inOut', stagger: 0.09 }, 0.1)
        .from('[data-hero-tile] img', { scale: 1.3, duration: 1.8, ease: 'expo.out', stagger: 0.09 }, 0.3)
        .from('[data-hero-badge]', { scale: 0, rotate: -90, duration: 1, ease: 'back.out(1.6)' }, '-=1')
      gsap.utils.toArray('[data-hero-speed]').forEach((el) => {
        gsap.to(el, {
          yPercent: -parseFloat(el.dataset.heroSpeed) * 40,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
      })
    }, root)
    return () => {
      ctx.revert()
      split?.revert()
    }
  }, [])

  return (
    <section ref={root} className="relative overflow-hidden" aria-labelledby="hero-title">
      <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 size-[34rem] rounded-full bg-beige/70 blur-3xl" />
      <div className="container-x relative grid items-center gap-12 pb-16 pt-8 lg:min-h-[calc(100svh-6.5rem)] lg:grid-cols-[1.1fr_1fr] lg:pb-20 lg:pt-10">
        <div className="relative z-10">
          <p className="eyebrow mb-5" data-hero-fade>
            Handmade in Pakistan · <span lang="ur" className="font-serif text-sm normal-case tracking-normal">رنگ و دستکاری</span>
          </p>
          <h1 id="hero-title" data-hero-title className="display text-[3.4rem] sm:text-[5.5rem] lg:text-[6.4rem] xl:text-[7.6rem]">
            Handmade with love, designed by <span className="accent text-terracotta-dark">you.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed muted" data-hero-fade>
            Shop ready-made crochet pieces or design your own. Pick the colours, the size and the name, and see an estimated price before you order.
          </p>
          <div className="mt-8 flex flex-wrap gap-3" data-hero-fade>
            <Button ref={shopBtn} to="/shop" size="lg" iconRight={ArrowRight}>Shop Now</Button>
            <Button ref={customBtn} to="/customize" size="lg" variant="outline" icon={Sparkles}>Customise Yours</Button>
          </div>
          <ul className="mt-10 grid max-w-lg grid-cols-3 gap-4 text-xs font-semibold sm:text-sm" data-hero-fade>
            <li className="flex flex-col gap-1.5"><Truck className="size-5 text-terracotta-dark" aria-hidden />Cash on Delivery</li>
            <li className="flex flex-col gap-1.5"><BadgeCheck className="size-5 text-terracotta-dark" aria-hidden />Price shown before you order</li>
            <li className="flex flex-col gap-1.5"><MessageCircle className="size-5 text-terracotta-dark" aria-hidden />WhatsApp updates</li>
          </ul>
        </div>

        <div className="relative mx-auto h-[400px] w-full max-w-[560px] sm:h-[520px] lg:h-[620px]">
          {HERO_IMAGES.map((img, i) => (
            <div key={img.src} data-hero-speed={TILE_SPEED[i]} className={`absolute ${TILE_LAYOUT[i]}`}>
              <div data-hero-tile className="h-full w-full overflow-hidden rounded-[1.5rem] bg-beige shadow-[0_24px_50px_-24px_color-mix(in_srgb,var(--color-ink)_55%,transparent)] ring-4 ring-cream">
                <img src={img.src} alt={img.alt} className="h-full w-full object-cover" fetchPriority={i === 0 ? 'high' : undefined} />
              </div>
            </div>
          ))}
          {/* Positioned without CSS translate: GSAP owns this element's transform while it animates. */}
          <div data-hero-badge className="absolute -bottom-3 left-[calc(50%-3.5rem)] z-40 size-28 sm:left-[calc(50%-4rem)] sm:size-32"><SpinningBadge /></div>
        </div>
      </div>
    </section>
  )
}
