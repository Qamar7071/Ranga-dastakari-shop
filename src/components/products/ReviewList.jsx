import { Stars } from '../common/Rating'
import { SampleBadge } from '../common/Badge'
import { formatDate, initials } from '../../utils/format'

export function ReviewSummary({ avg = 0, count = 0 }) {
  return (
    <div className="flex items-center gap-3">
      <span className="display text-5xl">{count ? avg.toFixed(1) : '–'}</span>
      <div>
        <Stars value={avg} />
        <p className="mt-0.5 text-sm muted">{count ? `Based on ${count} review${count > 1 ? 's' : ''}` : 'No reviews yet'}</p>
      </div>
    </div>
  )
}

export function ReviewCard({ review, showProduct = false }) {
  return (
    <figure className="card-surface flex h-full flex-col p-6">
      <div className="flex items-center justify-between gap-3">
        <Stars value={review.rating} />
        {review.isDemo && <SampleBadge className="bg-beige" />}
      </div>
      {review.title && <p className="mt-4 font-semibold">{review.title}</p>}
      <blockquote className="mt-2 flex-1 text-sm leading-relaxed muted">“{review.text}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-beige pt-4">
        <span className="flex size-9 items-center justify-center rounded-full bg-sage-light text-sm font-bold">{initials(review.userName)}</span>
        <span className="text-sm">
          <span className="block font-semibold">{review.userName}</span>
          <span className="muted">{showProduct && review.productName ? `${review.productName} · ` : ''}{formatDate(review.createdAt)}</span>
        </span>
      </figcaption>
    </figure>
  )
}

export function ReviewList({ reviews }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {reviews.map((r) => (
        <ReviewCard key={r.id} review={r} />
      ))}
    </div>
  )
}
