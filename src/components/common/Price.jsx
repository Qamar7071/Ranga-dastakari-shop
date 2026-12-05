import { formatPrice } from '../../utils/format'

export function Price({ value, compareAt, from = false, className = '' }) {
  return (
    <span className={`inline-flex items-baseline gap-2 ${className}`}>
      {from && <span className="text-xs font-medium muted">From</span>}
      <span className="font-semibold text-ink">{formatPrice(value)}</span>
      {compareAt > value && <span className="text-sm muted line-through">{formatPrice(compareAt)}</span>}
    </span>
  )
}
