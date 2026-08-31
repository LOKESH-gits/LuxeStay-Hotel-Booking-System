import { useEffect, useState } from 'react'
import { Star, Check, X, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import PageLoader from '../../components/ui/PageLoader'
import ErrorState from '../../components/ui/ErrorState'
import EmptyState from '../../components/ui/EmptyState'
import { adminListReviews, adminSetReviewApproval, adminDeleteReview } from '../../services/adminService'
import { formatDate } from '../../utils/format'

export default function AdminReviews() {
  const [status, setStatus] = useState('loading')
  const [reviews, setReviews] = useState([])

  async function load() {
    setStatus('loading')
    const { data, error } = await adminListReviews()
    if (error) {
      setStatus('error')
      return
    }
    setReviews(data)
    setStatus('success')
  }

  useEffect(() => {
    load()
  }, [])

  async function handleApproval(review, approve) {
    const { error } = await adminSetReviewApproval(review.id, approve)
    if (error) {
      toast.error('Could not update review.')
      return
    }
    toast.success(approve ? 'Review approved.' : 'Review hidden.')
    load()
  }

  async function handleDelete(review) {
    if (!window.confirm('Delete this review permanently?')) return
    const { error } = await adminDeleteReview(review.id)
    if (error) {
      toast.error('Could not delete review.')
      return
    }
    toast.success('Review deleted.')
    load()
  }

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">Reviews</h1>

      {status === 'loading' && <PageLoader />}
      {status === 'error' && <ErrorState message="Couldn't load reviews." onRetry={load} />}
      {status === 'success' && reviews.length === 0 && <EmptyState title="No reviews yet" />}

      {status === 'success' && reviews.length > 0 && (
        <div className="flex flex-col gap-3">
          {reviews.map((r) => (
            <div key={r.id} className="card-surface flex flex-col gap-2 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-ink-800 dark:text-ivory-100">{r.title}</p>
                  <p className="text-xs text-ink-400 dark:text-ivory-400/60">
                    {r.profiles?.full_name} on <strong>{r.hotels?.name}</strong> · {formatDate(r.created_at)}
                  </p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${r.is_approved ? 'bg-pine-50 text-pine-600 dark:bg-pine-700/30 dark:text-pine-200' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'}`}>
                  {r.is_approved ? 'Visible' : 'Hidden'}
                </span>
              </div>
              <div className="flex gap-0.5 text-brass-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={13} fill={i < r.rating ? 'currentColor' : 'none'} />
                ))}
              </div>
              <p className="text-sm text-ink-500 dark:text-ivory-300">{r.comment}</p>
              <div className="mt-1 flex gap-2">
                {!r.is_approved && (
                  <button onClick={() => handleApproval(r, true)} className="btn-secondary !px-3 !py-1.5 !text-xs">
                    <Check size={13} /> Approve
                  </button>
                )}
                {r.is_approved && (
                  <button onClick={() => handleApproval(r, false)} className="btn-secondary !px-3 !py-1.5 !text-xs">
                    <X size={13} /> Hide
                  </button>
                )}
                <button onClick={() => handleDelete(r)} className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-900/40 dark:text-red-300 dark:hover:bg-red-900/10">
                  <Trash2 size={13} className="inline" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
