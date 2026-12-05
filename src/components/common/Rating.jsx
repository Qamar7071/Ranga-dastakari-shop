import { Star } from 'lucide-react'

export function Stars({ value = 0, size = 'size-4', className = '' }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${value} out of 5 stars`} role="img">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${size} ${value >= n - 0.25 ? 'fill-terracotta text-terracotta' : value >= n - 0.75 ? 'fill-terracotta/50 text-terracotta' : 'fill-transparent text-beige-dark'}`} aria-hidden />
      ))}
    </span>
  )
}

export function RatingInput({ value, onChange, id = 'rating', error }) {
  return (
    <div>
      <div role="radiogroup" aria-labelledby={`${id}-label`} className="flex gap-1" id={id}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onClick={() => onChange(n)}
            className="rounded-md p-1 transition-transform hover:scale-110"
          >
            <Star className={`size-7 ${value >= n ? 'fill-terracotta text-terracotta' : 'text-beige-dark'}`} aria-hidden />
          </button>
        ))}
      </div>
      {error && <p className="mt-1 text-sm text-danger" role="alert">{error}</p>}
    </div>
  )
}
