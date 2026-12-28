import { Link } from 'react-router-dom'
import { Calendar, Users, MapPin, Star } from 'lucide-react'
import { formatCurrency, formatDate, STATUS_STYLES } from '../../utils/format'

export default function BookingCard({ booking, onCancel, onReview, cancelling, reviewed = false }) {
  const canCancel = booking.status === 'pending' || booking.status === 'confirmed'
  const canReview = booking.status === 'completed' && !reviewed

  return (
    <div className="card-surface flex flex-col gap-4 p-4 sm:flex-row">
      <img src={booking.hotels?.image_url} alt="" className="h-32 w-full shrink-0 rounded-xl object-cover sm:h-auto sm:w-36" />

      <div className="flex flex-1 flex-col gap-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-display text-base font-semibold text-ink-800 dark:text-ivory-100">
              {booking.hotels?.name}
            </p>
            <p className="flex items-center gap-1 text-xs text-ink-400 dark:text-ivory-400/60">
              <MapPin size={12} /> {booking.hotels?.city}
            </p>
          </div>
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${STATUS_STYLES[booking.status]}`}>
            {booking.status}
          </span>
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-500 dark:text-ivory-300">
          <span className="flex items-center gap-1"><Calendar size={12} /> {formatDate(booking.check_in)} → {formatDate(booking.check_out)}</span>
          <span className="flex items-center gap-1"><Users size={12} /> {booking.guests} guests</span>
          <span>{booking.rooms?.room_type} Room</span>
        </div>

        <p className="font-mono text-xs text-ink-300 dark:text-ivory-400/50">Ref: {booking.booking_reference}</p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-2">
          <p className="font-display text-lg font-semibold text-ink-800 dark:text-ivory-100">
            {formatCurrency(booking.total_price)}
          </p>
          <div className="flex flex-wrap gap-2">
            <Link to={`/confirmation/${booking.booking_reference}`} className="btn-secondary !px-3 !py-1.5 !text-xs">
              View Booking
            </Link>
            {booking.status === 'completed' && reviewed && (
              <span className="inline-flex items-center gap-1 rounded-full bg-pine-50 px-3 py-1.5 text-xs font-semibold text-pine-600 dark:bg-pine-700/30 dark:text-pine-200">
                <Star size={12} fill="currentColor" /> Reviewed
              </span>
            )}
            {canReview && (
              <button onClick={() => onReview(booking)} className="btn-secondary !px-3 !py-1.5 !text-xs">
                <Star size={13} /> Write Review
              </button>
            )}
            {canCancel && (
              <button
                onClick={() => onCancel(booking)}
                disabled={cancelling}
                className="rounded-full border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900/40 dark:text-red-300 dark:hover:bg-red-900/10"
              >
                Cancel Booking
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
