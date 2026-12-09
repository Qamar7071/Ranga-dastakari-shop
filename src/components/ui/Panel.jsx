/** A white card section with an optional title and action, used in forms and dashboards. */
export function Panel({ title, description, action, children, className = '' }) {
  return (
    <section className={`rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-soft sm:p-6 ${className}`}>
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-semibold">{title}</h2>}
            {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
