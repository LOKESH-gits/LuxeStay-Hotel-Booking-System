import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { CheckCircle2, Printer, Home, Archive, MapPin } from 'lucide-react'
import PageLoader from '../components/ui/PageLoader'
import ErrorState from '../components/ui/ErrorState'
import PriceSummary from '../components/booking/PriceSummary'
import { getBookingByReference } from '../services/bookingService'
import { formatDate } from '../utils/format'

export default function BookingConfirmation() {
  const { reference } = useParams()
  const [status, setStatus] = useState('loading')
  const [booking, setBooking] = useState(null)

  async function load() {
    setStatus('loading')
    const { data, error } = await getBookingByReference(reference)
    if (error || !data) {
      setStatus('error')
      return
    }
    setBooking(data)
    setStatus('success')
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference])

  if (status === 'loading') return <PageLoader />
  if (status === 'error') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <ErrorState message="We couldn't find a booking with that reference." onRetry={load} />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-col items-center text-center print:hidden">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-pine-50 text-pine-600 dark:bg-pine-700/30 dark:text-pine-300">
          <CheckCircle2 size={30} />
        </div>
        <h1 className="font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">Booking Confirmed</h1>
        <p className="mt-1 text-sm text-ink-400 dark:text-ivory-400/60">A confirmation has been recorded to your account.</p>
      </div>

      {/* "Boarding pass" style confirmation card */}
      <div className="card-surface overflow-hidden">
        <div className="flex items-center justify-between bg-ink-800 px-6 py-4 text-ivory-100 dark:bg-ink-950">
          <div>
            <p className="text-[11px] uppercase tracking-wide text-brass-300">Booking Reference</p>
            <p className="font-mono text-lg font-semibold">{booking.booking_reference}</p>
          </div>
          <span className="rounded-full bg-brass-400/20 px-3 py-1 text-xs font-semibold capitalize text-brass-300">
            {booking.status}
          </span>
        </div>

        <div className="p-6">
          <div className="flex items-start justify-between gap-4 border-b border-dashed border-ink-200 pb-5 dark:border-ink-600">
            <div>
              <p className="font-display text-lg font-semibold text-ink-800 dark:text-ivory-100">{booking.hotels?.name}</p>
              <p className="flex items-center gap-1 text-xs text-ink-400 dark:text-ivory-400/60">
                <MapPin size={12} /> {booking.hotels?.address}
              </p>
            </div>
            <img src={booking.hotels?.image_url} alt="" className="h-14 w-16 shrink-0 rounded-lg object-cover" />
          </div>

          <div className="grid grid-cols-2 gap-4 border-b border-dashed border-ink-200 py-5 text-sm dark:border-ink-600 sm:grid-cols-4">
            <div>
              <p className="text-[11px] text-ink-400 dark:text-ivory-400/60">Check-in</p>
              <p className="font-medium text-ink-800 dark:text-ivory-100">{formatDate(booking.check_in)}</p>
            </div>
            <div>
              <p className="text-[11px] text-ink-400 dark:text-ivory-400/60">Check-out</p>
              <p className="font-medium text-ink-800 dark:text-ivory-100">{formatDate(booking.check_out)}</p>
            </div>
            <div>
              <p className="text-[11px] text-ink-400 dark:text-ivory-400/60">Room</p>
              <p className="font-medium text-ink-800 dark:text-ivory-100">{booking.rooms?.room_type}</p>
            </div>
            <div>
              <p className="text-[11px] text-ink-400 dark:text-ivory-400/60">Guests</p>
              <p className="font-medium text-ink-800 dark:text-ivory-100">{booking.guests}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-b border-dashed border-ink-200 py-5 text-sm dark:border-ink-600 sm:grid-cols-3">
            <div>
              <p className="text-[11px] text-ink-400 dark:text-ivory-400/60">Guest name</p>
              <p className="font-medium text-ink-800 dark:text-ivory-100">{booking.guest_name}</p>
            </div>
            <div>
              <p className="text-[11px] text-ink-400 dark:text-ivory-400/60">Email</p>
              <p className="font-medium text-ink-800 dark:text-ivory-100">{booking.guest_email}</p>
            </div>
            <div>
              <p className="text-[11px] text-ink-400 dark:text-ivory-400/60">Phone</p>
              <p className="font-medium text-ink-800 dark:text-ivory-100">{booking.guest_phone}</p>
            </div>
          </div>

          <div className="py-5">
            <PriceSummary
              nights={booking.nights}
              pricePerNight={booking.room_price / booking.nights}
              roomPrice={booking.room_price}
              tax={booking.tax}
              serviceFee={booking.service_fee}
              discount={booking.discount}
              total={booking.total_price}
              couponCode={booking.coupon_code}
            />
            <p className="mt-3 text-center text-xs text-ink-400 dark:text-ivory-400/60">
              Payment: Pay at hotel · Status: {booking.payment_status.replace(/_/g, ' ')}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 print:hidden sm:flex-row">
        <button onClick={() => window.print()} className="btn-secondary flex-1">
          <Printer size={16} /> Print / Download
        </button>
        <Link to="/my-bookings" className="btn-secondary flex-1">
          <Archive size={16} /> View My Bookings
        </Link>
        <Link to="/" className="btn-primary flex-1">
          <Home size={16} /> Back to Home
        </Link>
      </div>
    </div>
  )
}
