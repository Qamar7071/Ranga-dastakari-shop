import { StitchPattern } from '../../components/brand/StitchPattern'
import { SampleBadge } from '../../components/ui/Badge'
import { useShopPhotos } from '../../hooks/useShopPhotos'

/**
 * Two-column shell for the sign-in pages: the form on the left and, on large screens, a dark
 * panel with the shop's line and three small photos of its own pieces (`offset` picks which).
 */
export function AuthShell({ title, accent, subtitle, children, offset = 0 }) {
  const { photos } = useShopPhotos()
  const start = photos.length ? offset % photos.length : 0
  const picks = [...photos.slice(start), ...photos.slice(0, start)].slice(0, 3)
  return (
    <div className="container-x grid items-start gap-12 py-12 lg:grid-cols-2 lg:py-16">
      <div className="mx-auto w-full max-w-md">
        <h1 className="display text-[2.5rem] sm:text-display-sm">
          {title} {accent && <span className="accent text-terracotta-dark">{accent}</span>}
        </h1>
        {subtitle && <p className="mt-3 text-muted">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
      <aside aria-hidden className="relative hidden min-h-[560px] flex-col justify-between overflow-hidden rounded-[1.5rem] bg-chocolate p-10 text-ivory shadow-soft lg:sticky lg:top-32 lg:flex">
        <StitchPattern className="text-ivory/[0.07]" />
        <div className="relative">
          <p className="eyebrow text-terracotta-light">Handmade crochet</p>
          <p className="display mt-4 max-w-sm text-h1">
            Imagine it. Customize it. <span className="accent text-terracotta-light">Crochet it.</span>
          </p>
        </div>
        {picks.length > 0 && (
          <ul className="relative mt-10 grid grid-cols-3 gap-3">
            {picks.map((p) => (
              <li key={p.url} className="relative aspect-[4/5] overflow-hidden rounded-xl bg-ivory/10">
                <img src={p.url} alt="" loading="lazy" className="h-full w-full object-cover" />
                {p.isDemo && <SampleBadge className="absolute left-2 top-2" />}
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  )
}
