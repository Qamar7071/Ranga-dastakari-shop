/**
 * Section heading: eyebrow, serif title (optional italic accent), description, and an optional action.
 * Sizes follow the type scale: lg = H1 (40), md = H2 (30), sm = H3 (22).
 */
export function SectionHeading({ eyebrow, title, accent, description, action, align = 'left', className = '', as: Tag = 'h2', size = 'lg', id }) {
  const sizes = { lg: 'text-[2rem] sm:text-h1', md: 'text-[1.6rem] sm:text-h2', sm: 'text-h3' }
  const center = align === 'center'
  return (
    <div className={`flex flex-col gap-4 ${center ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between'} ${className}`}>
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <Tag id={id} className={`display ${sizes[size]}`}>
          {title} {accent && <span className="accent text-terracotta-dark">{accent}</span>}
        </Tag>
        {description && <p className={`mt-3 max-w-xl text-muted ${center ? 'mx-auto' : ''}`}>{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
