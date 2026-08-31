import { Star } from 'lucide-react'
import { formatDate } from '../../utils/format'

export default function ReviewCard({ review }) {
  return (
    <div className="border-b border-ink-100/60 py-4 last:border-0 dark:border-ink-600">
      <div className="mb-1 flex items-center justify-between">
        <p className="text-sm font-semibold text-ink-800 dark:text-ivory-100">
          {review.profiles?.full_name || 'LuxeStay guest'}
        </p>
        <span className="text-xs text-ink-300 dark:text-ivory-400/50">{formatDate(review.created_at)}</span>
      </div>
      <div className="mb-1.5 flex gap-0.5 text-brass-400">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} size={13} fill={i < review.rating ? 'currentColor' : 'none'} />
        ))}
      </div>
      <p className="text-sm font-medium text-ink-800 dark:text-ivory-100">{review.title}</p>
      <p className="mt-0.5 text-sm text-ink-500 dark:text-ivory-300">{review.comment}</p>
    </div>
  )
}
