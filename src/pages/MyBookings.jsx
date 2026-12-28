import { useEffect, useState } from 'react'
import { CalendarX2 } from 'lucide-react'
import toast from 'react-hot-toast'
import PageLoader from '../components/ui/PageLoader'
import ErrorState from '../components/ui/ErrorState'
import EmptyState from '../components/ui/EmptyState'
import BookingCard from '../components/booking/BookingCard'
import ReviewForm from '../components/reviews/ReviewForm'
import { useAuth } from '../contexts/AuthContext'
import { getMyBookings, cancelBooking, getMyReviewedBookingIds } from '../services/bookingService'

const TABS = [
  { key: 'upcoming', label: 'Upcoming', statuses: ['pending', 'confirmed'] },
  { key: 'completed', label: 'Completed', statuses: ['completed'] },
  { key: 'cancelled', label: 'Cancelled', statuses: ['cancelled'] },
]

export default function MyBookings() {
  const { user } = useAuth()
  const [status, setStatus] = useState('loading')
  const [bookings, setBookings] = useState([])
  const [tab, setTab] = useState('upcoming')
  const [cancellingId, setCancellingId] = useState(null)
  const [reviewTarget, setReviewTarget] = useState(null)
  const [reviewed, setReviewed] = useState(new Set())

  async function load() {
    setStatus('loading')
    const { data, error } = await getMyBookings(user.id)
    if (error) {
      setStatus('error')
      return
    }
    const { data: reviewedIds } = await getMyReviewedBookingIds(user.id)
    setReviewed(reviewedIds)
    setBookings(data)
    setStatus('success')
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id])

  async function handleCancel(booking) {
    if (!window.confirm(`Cancel booking ${booking.booking_reference}? This cannot be undone.`)) return
    setCancellingId(booking.id)
    const { error } = await cancelBooking(booking.id)
    setCancellingId(null)

    if (error) {
      toast.error(error.message || 'Could not cancel this booking.')
      return
    }
    toast.success('Booking cancelled.')
    load()
  }

  const activeStatuses = TABS.find((t) => t.key === tab).statuses
  const filtered = bookings.filter((b) => activeStatuses.includes(b.status))

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">My Bookings</h1>

      <div className="mb-6 flex gap-2 border-b border-ink-100 dark:border-ink-600">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`border-b-2 px-4 py-2.5 text-sm font-medium transition ${
              tab === t.key
                ? 'border-brass-400 text-ink-800 dark:text-ivory-100'
                : 'border-transparent text-ink-400 dark:text-ivory-400/50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {status === 'loading' && <PageLoader />}
      {status === 'error' && <ErrorState message="Couldn't load your bookings." onRetry={load} />}

      {status === 'success' && filtered.length === 0 && (
        <EmptyState
          icon={CalendarX2}
          title={`No ${tab} bookings`}
          description="Once you book a stay, it'll show up here."
        />
      )}

      {status === 'success' && filtered.length > 0 && (
        <div className="flex flex-col gap-4">
          {filtered.map((b) => (
            <BookingCard
              key={b.id}
              booking={b}
              onCancel={handleCancel}
              onReview={setReviewTarget}
              cancelling={cancellingId === b.id}
              reviewed={reviewed.has(b.id)}
            />
          ))}
        </div>
      )}

      {reviewTarget && (
        <ReviewForm booking={reviewTarget} onClose={() => setReviewTarget(null)} onSubmitted={load} />
      )}
    </div>
  )
}
