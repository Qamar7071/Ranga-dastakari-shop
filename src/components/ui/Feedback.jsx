import { Loader2, AlertTriangle, RefreshCw } from 'lucide-react'
import { Button } from './Button'

export function Spinner({ className = 'size-6', label = 'Loading' }) {
  return (
    <span role="status" className="inline-flex items-center gap-2">
      <Loader2 className={`animate-spin text-terracotta ${className}`} aria-hidden />
      <span className="sr-only">{label}</span>
    </span>
  )
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
      <YarnSpinner />
      <p className="text-sm text-muted">{label}</p>
    </div>
  )
}

export function YarnSpinner() {
  return (
    <svg viewBox="0 0 48 48" className="size-11" role="status" aria-label="Loading">
      <circle cx="24" cy="24" r="16" fill="none" className="stroke-line" strokeWidth="4" />
      <circle cx="24" cy="24" r="16" fill="none" strokeWidth="4" strokeLinecap="round" strokeDasharray="30 100" className="origin-center animate-spin stroke-terracotta" style={{ transformBox: 'fill-box' }} />
    </svg>
  )
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-xl bg-cream ${className}`} aria-hidden />
}

export function EmptyState({ title, description, action, image, icon: Icon, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-dashed border-line bg-white/60 px-6 py-14 text-center ${className}`}>
      {Icon ? (
        <span className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-terracotta-tint text-terracotta-dark">
          <Icon className="size-6" aria-hidden />
        </span>
      ) : image ? (
        <img src={image} alt="" className="mb-5 h-20 w-auto rounded-2xl object-cover" loading="lazy" />
      ) : null}
      <h3 className="display text-h3">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function ErrorState({ title = 'Something went wrong', message, onRetry, className = '' }) {
  return (
    <div role="alert" className={`flex flex-col items-center rounded-[var(--radius-card)] border border-status-red bg-status-red/40 px-6 py-10 text-center ${className}`}>
      <AlertTriangle className="mb-3 size-7 text-danger" aria-hidden />
      <h3 className="font-semibold">{title}</h3>
      {message && <p className="mt-1 max-w-md text-sm text-muted">{message}</p>}
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-5" icon={RefreshCw} onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  )
}

export function Notice({ tone = 'info', children, className = '', icon: Icon }) {
  const tones = {
    info: 'bg-cream text-chocolate',
    warn: 'bg-status-amber text-status-amber-ink',
    success: 'bg-status-green text-status-green-ink',
    danger: 'bg-status-red text-status-red-ink',
  }
  return (
    <div className={`flex gap-3 rounded-[var(--radius-input)] px-4 py-3 text-sm ${tones[tone]} ${className}`}>
      {Icon && <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />}
      <div className="min-w-0">{children}</div>
    </div>
  )
}
