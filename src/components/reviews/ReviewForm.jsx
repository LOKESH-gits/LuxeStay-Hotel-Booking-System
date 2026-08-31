import { useState } from 'react'
import { X, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import { supabase } from '../../lib/supabaseClient'

export default function ReviewForm({ booking, onClose, onSubmitted }) {
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim() || !comment.trim()) {
      setError('Please add a title and a comment.')
      return
    }
    setError('')
    setSubmitting(true)

    const { error: insertError } = await supabase.from('reviews').insert({
      hotel_id: booking.hotel_id,
      user_id: booking.user_id,
      booking_id: booking.id,
      rating,
      title: title.trim(),
      comment: comment.trim(),
    })

    setSubmitting(false)
    if (insertError) {
      toast.error(insertError.message || 'Could not submit review.')
      return
    }
    toast.success('Thanks for your review!')
    onSubmitted?.()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-ink-900/40" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-md rounded-t-2xl bg-ivory-100 p-6 shadow-lift dark:bg-ink-800 sm:rounded-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-ink-800 dark:text-ivory-100">
            Review your stay at {booking.hotels?.name}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-ink-400 dark:text-ivory-300">
            <X size={20} />
          </button>
        </div>

        <div className="mb-4 flex justify-center gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} star`}>
              <Star size={28} className={n <= rating ? 'text-brass-400' : 'text-ink-200 dark:text-ink-600'} fill={n <= rating ? 'currentColor' : 'none'} />
            </button>
          ))}
        </div>

        <label htmlFor="rtitle" className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Title</label>
        <input id="rtitle" value={title} onChange={(e) => setTitle(e.target.value)} className="input-field mb-4" placeholder="Sum up your stay" />

        <label htmlFor="rcomment" className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Your review</label>
        <textarea id="rcomment" value={comment} onChange={(e) => setComment(e.target.value)} rows={4} className="input-field mb-2 resize-none" placeholder="What stood out about your stay?" />

        {error && <p className="mb-2 text-xs text-red-600">{error}</p>}

        <button type="submit" disabled={submitting} className="btn-primary mt-2 w-full">
          {submitting ? 'Submitting…' : 'Submit review'}
        </button>
      </form>
    </div>
  )
}
