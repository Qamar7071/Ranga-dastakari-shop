import { X } from 'lucide-react'

/**
 * Chip: an interactive pill, used for filters and quick choices.
 * Pass `selected` for toggle chips, or `onRemove` for an active-filter chip with a close button.
 */
export function Chip({ children, selected = false, onClick, onRemove, icon: Icon, className = '', as: Tag = 'button', ...rest }) {
  const base = `inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors ${
    selected ? 'border-chocolate bg-chocolate text-ivory' : 'border-line bg-white text-chocolate hover:border-chocolate/40'
  } ${className}`
  return (
    <Tag type={Tag === 'button' ? 'button' : undefined} onClick={onClick} aria-pressed={onClick && Tag === 'button' ? selected : undefined} className={base} {...rest}>
      {Icon && <Icon className="size-4" aria-hidden />}
      {children}
      {onRemove && (
        <span
          role="button"
          tabIndex={0}
          aria-label={`Remove ${typeof children === 'string' ? children : 'filter'}`}
          onClick={(e) => { e.stopPropagation(); onRemove() }}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onRemove() } }}
          className="-mr-1.5 rounded-full p-0.5 hover:bg-black/10"
        >
          <X className="size-3.5" aria-hidden />
        </span>
      )}
    </Tag>
  )
}
