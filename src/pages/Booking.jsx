import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { Tag, User, Mail, Phone, ShieldAlert, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import PageLoader from '../components/ui/PageLoader'
import ErrorState from '../components/ui/ErrorState'
import PriceSummary from '../components/booking/PriceSummary'
import { useAuth } from '../contexts/AuthContext'
import { getRoomById } from '../services/hotelService'
import { checkRoomAvailability, createBooking, validateCoupon } from '../services/bookingService'
import { nightsBetween, formatDate } from '../utils/format'

export default function Booking() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { user, profile } = useAuth()

  const roomId = searchParams.get('room')
  const checkIn = searchParams.get('checkIn')
  const checkOut = searchParams.get('checkOut')
  const guests = Number(searchParams.get('guests') || 1)

  const [status, setStatus] = useState('loading') // loading | ready | unavailable | error
  const [room, setRoom] = useState(null)
  const [coupon, setCoupon] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [couponError, setCouponError] = useState('')
  const [checkingCoupon, setCheckingCoupon] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const [guestInfo, setGuestInfo] = useState({
    name: profile?.full_name || '',
    email: user?.email || '',
    phone: profile?.phone || '',
  })
  const [formErrors, setFormErrors] = useState({})

  const nights = nightsBetween(checkIn, checkOut)

  async function load() {
    if (!roomId || !checkIn || !checkOut) {
      setStatus('error')
      return
    }
    setStatus('loading')
    const { data, error } = await getRoomById(roomId)
    if (error || !data) {
      setStatus('error')
      return
    }
    if (guests > data.capacity) {
      setStatus('unavailable')
      return
    }
    setRoom(data)

    const { available, error: availError } = await checkRoomAvailability(roomId, checkIn, checkOut)
    if (availError) {
      setStatus('error')
      return
    }
    setStatus(available ? 'ready' : 'unavailable')
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, checkIn, checkOut])

  useEffect(() => {
    setGuestInfo((g) => ({
      name: g.name || profile?.full_name || '',
      email: g.email || user?.email || '',
      phone: g.phone || profile?.phone || '',
    }))
  }, [profile, user])

  const roomPrice = room ? room.price_per_night * nights : 0
  const tax = Math.round(roomPrice * 0.12)
  const serviceFee = Math.round(roomPrice * 0.03)
  const discount = appliedCoupon ? Math.round(roomPrice * (appliedCoupon.discount_percent / 100)) : 0
  const total = roomPrice + tax + serviceFee - discount

  async function handleApplyCoupon() {
    if (!coupon.trim()) return
    setCheckingCoupon(true)
    setCouponError('')
    const { data, error } = await validateCoupon(coupon.trim())
    setCheckingCoupon(false)

    if (error || !data) {
      setCouponError('Invalid or expired coupon code.')
      setAppliedCoupon(null)
      return
    }
    if (roomPrice < data.min_amount) {
      setCouponError(`This code requires a minimum of ₹${data.min_amount} on the room total.`)
      setAppliedCoupon(null)
      return
    }
    setAppliedCoupon(data)
    toast.success(`${data.code} applied — ${data.discount_percent}% off`)
  }

  function validate() {
    const errs = {}
    if (!guestInfo.name.trim()) errs.name = 'Name is required.'
    if (!/^\S+@\S+\.\S+$/.test(guestInfo.email)) errs.email = 'Enter a valid email.'
    if (!/^[0-9+\-\s]{7,15}$/.test(guestInfo.phone)) errs.phone = 'Enter a valid phone number.'
    setFormErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleConfirm() {
    if (!validate()) return
    setSubmitting(true)
    const { data, error } = await createBooking({
      roomId,
      checkIn,
      checkOut,
      guests,
      guestName: guestInfo.name.trim(),
      guestEmail: guestInfo.email.trim(),
      guestPhone: guestInfo.phone.trim(),
      couponCode: appliedCoupon?.code,
    })
    setSubmitting(false)

    if (error) {
      toast.error(error.message || 'Could not complete this booking.')
      // Someone may have taken the last unit — re-check availability
      load()
      return
    }
    toast.success('Booking confirmed!')
    navigate(`/confirmation/${data.booking_reference}`)
  }

  if (status === 'loading') return <PageLoader />

  if (status === 'error') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <ErrorState message="This booking link looks incomplete or invalid." onRetry={load} />
      </div>
    )
  }

  if (status === 'unavailable') {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <ShieldAlert size={32} className="mx-auto mb-3 text-amber-500" />
        <h1 className="font-display text-xl font-semibold text-ink-800 dark:text-ivory-100">
          This room is no longer available
        </h1>
        <p className="mt-2 text-sm text-ink-400 dark:text-ivory-400/60">
          Either someone booked the last unit for these dates, or the guest count exceeds this room's capacity.
        </p>
        <Link to={room?.hotels ? `/hotel/${room.hotels.slug}` : '/search'} className="btn-primary mt-6 inline-flex">
          Choose another room
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">Confirm your booking</h1>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex-1 space-y-6">
          {/* Hotel + room summary */}
          <div className="card-surface flex gap-4 p-4">
            <img src={room.image_url} alt={room.room_type} className="h-20 w-24 shrink-0 rounded-xl object-cover" />
            <div>
              <p className="text-xs text-ink-400 dark:text-ivory-400/60">{room.hotels?.name} · {room.hotels?.location}</p>
              <p className="font-display text-base font-semibold text-ink-800 dark:text-ivory-100">{room.room_type} Room</p>
              <p className="text-xs text-ink-400 dark:text-ivory-400/60">
                {formatDate(checkIn)} → {formatDate(checkOut)} · {nights} night{nights === 1 ? '' : 's'} · {guests} guest{guests === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          {/* Guest info */}
          <div className="card-surface p-5">
            <h2 className="mb-4 font-display text-base font-semibold text-ink-800 dark:text-ivory-100">Guest information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="name" className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Full name</label>
                <div className="relative">
                  <User size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
                  <input id="name" value={guestInfo.name} onChange={(e) => setGuestInfo({ ...guestInfo, name: e.target.value })} className="input-field pl-9" />
                </div>
                {formErrors.name && <p className="mt-1 text-xs text-red-600">{formErrors.name}</p>}
              </div>
              <div>
                <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Email</label>
                <div className="relative">
                  <Mail size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
                  <input id="email" type="email" value={guestInfo.email} onChange={(e) => setGuestInfo({ ...guestInfo, email: e.target.value })} className="input-field pl-9" />
                </div>
                {formErrors.email && <p className="mt-1 text-xs text-red-600">{formErrors.email}</p>}
              </div>
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Phone</label>
                <div className="relative">
                  <Phone size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
                  <input id="phone" value={guestInfo.phone} onChange={(e) => setGuestInfo({ ...guestInfo, phone: e.target.value })} className="input-field pl-9" />
                </div>
                {formErrors.phone && <p className="mt-1 text-xs text-red-600">{formErrors.phone}</p>}
              </div>
            </div>
          </div>

          {/* Coupon */}
          <div className="card-surface p-5">
            <h2 className="mb-3 font-display text-base font-semibold text-ink-800 dark:text-ivory-100">Have a coupon?</h2>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
                <input
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                  placeholder="e.g. SUMMER20"
                  className="input-field pl-9 font-mono"
                />
              </div>
              <button onClick={handleApplyCoupon} disabled={checkingCoupon} className="btn-secondary shrink-0">
                {checkingCoupon ? 'Checking…' : 'Apply'}
              </button>
            </div>
            {couponError && <p className="mt-2 text-xs text-red-600">{couponError}</p>}
            {appliedCoupon && (
              <p className="mt-2 flex items-center gap-1 text-xs font-medium text-pine-600 dark:text-pine-300">
                <CheckCircle2 size={13} /> {appliedCoupon.code} applied — {appliedCoupon.discount_percent}% off
              </p>
            )}
          </div>

          <div className="rounded-xl2 border border-dashed border-ink-200 p-4 text-xs text-ink-400 dark:border-ink-600 dark:text-ivory-400/60">
            Payment: <strong className="text-ink-600 dark:text-ivory-200">Pay at hotel.</strong> No payment is collected now — this is a real confirmed booking, settled when you check in.
          </div>
        </div>

        {/* Price summary */}
        <aside className="lg:w-80 lg:shrink-0">
          <div className="card-surface sticky top-24 flex flex-col gap-4 p-5">
            <h2 className="font-display text-base font-semibold text-ink-800 dark:text-ivory-100">Price details</h2>
            <PriceSummary
              nights={nights}
              pricePerNight={room.price_per_night}
              roomPrice={roomPrice}
              tax={tax}
              serviceFee={serviceFee}
              discount={discount}
              total={total}
              couponCode={appliedCoupon?.code}
            />
            <button onClick={handleConfirm} disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Confirming…' : 'Confirm Booking'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}
