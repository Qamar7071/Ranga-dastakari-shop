export function AuthShell({ title, accent, subtitle, children, image = '/demo/sunflower-pot.webp' }) {
  return (
    <div className="container-x grid min-h-[calc(100vh-6.5rem)] items-center gap-12 py-12 lg:grid-cols-2">
      <div className="mx-auto w-full max-w-md">
        <h1 className="display text-5xl sm:text-6xl">
          {title} {accent && <span className="accent text-terracotta-dark">{accent}</span>}
        </h1>
        {subtitle && <p className="mt-3 muted">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
      <div className="relative hidden h-[620px] overflow-hidden rounded-[2rem] bg-beige lg:block">
        <img src={image} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
        <p className="absolute bottom-8 left-8 right-8 display text-4xl text-cream">Handmade with love, designed by <span className="accent">you.</span></p>
      </div>
    </div>
  )
}
