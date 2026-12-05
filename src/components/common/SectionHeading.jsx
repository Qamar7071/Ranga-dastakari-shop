/**
 * Nike-style section heading: small eyebrow, big condensed title,
 * optional italic serif accent word, optional action on the right.
 */
export function SectionHeading({ eyebrow, title, accent, description, action, align = 'left', className = '', as: Tag = 'h2', size = 'lg', id }) {
  const sizes = { lg: 'text-[2.6rem] sm:text-6xl lg:text-7xl', md: 'text-4xl sm:text-5xl', sm: 'text-3xl sm:text-4xl' }
  return (
    <div className={`flex flex-col gap-5 ${align === 'center' ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between'} ${className}`}>
      <div className={align === 'center' ? 'max-w-3xl' : 'max-w-3xl'}>
        {eyebrow && <p className="eyebrow mb-3" data-reveal="fade">{eyebrow}</p>}
        <Tag id={id} className={`display ${sizes[size]}`}>
          {/* Keyed inner span: SplitText rewrites its children, so React must replace it whole if the text changes. */}
          <span key={`${title}|${accent}`} data-reveal="lines" className="block">
            {title} {accent && <span className="accent text-terracotta-dark">{accent}</span>}
          </span>
        </Tag>
        {description && (
          <p className="mt-4 max-w-xl text-base muted sm:text-lg" data-reveal="fade">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
