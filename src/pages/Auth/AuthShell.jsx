/** Two-column shell for the sign-in pages: the form on the left, a photo on large screens. */
export function AuthShell({ title, accent, subtitle, children, image = '/demo/sunflower-pot.webp' }) {
  return (
    <div className="container-x grid items-start gap-12 py-12 lg:grid-cols-2 lg:py-16">
      <div className="mx-auto w-full max-w-md">
        <h1 className="display text-[2.5rem] sm:text-display-sm">
          {title} {accent && <span className="accent text-terracotta-dark">{accent}</span>}
        </h1>
        {subtitle && <p className="mt-3 text-muted">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
      <div className="relative hidden h-[600px] overflow-hidden rounded-[1.5rem] bg-cream shadow-soft lg:sticky lg:top-32 lg:block">
        <img src={image} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-chocolate/75 via-chocolate/10 to-transparent" />
        <p className="display absolute bottom-8 left-8 right-8 text-h1 text-ivory">
          Imagine it. Customize it. <span className="accent">Crochet it.</span>
        </p>
      </div>
    </div>
  )
}
