import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

/** Dashboard page heading: optional back link, title, description and actions on the right. */
export function PageHeader({ title, eyebrow, description, actions, back }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back && (
          <Link to={back.to} className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-chocolate">
            <ArrowLeft className="size-4" aria-hidden /> {back.label}
          </Link>
        )}
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="display text-[2rem] sm:text-h1">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}
