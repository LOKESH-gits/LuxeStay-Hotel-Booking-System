import { useEffect, useState } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { Star, MapPin, Clock, ShieldCheck, ChevronLeft, ChevronRight, Users, Calendar } from 'lucide-react'
import PageLoader from '../components/ui/PageLoader'
import ErrorState from '../components/ui/ErrorState'
import EmptyState from '../components/ui/EmptyState'
import RoomCard from '../components/rooms/RoomCard'
import ReviewCard from '../components/reviews/ReviewCard'
import { getHotelBySlug, getRoomsForHotel, getHotelReviews } from '../services/hotelService'
import { checkRoomAvailability } from '../services/bookingService'
import { todayISO, addDaysISO, formatDate } from '../utils/format'

export default function HotelDetails() {
  const { slug } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const [status, setStatus] = useState('loading')
  const [hotel, setHotel] = useState(null)
  const [rooms, setRooms] = useState([])
  const [reviews, setReviews] = useState([])
  const [activeImage, setActiveImage] = useState(0)
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [availability, setAvailability] = useState({}) // roomId -> boolean

  const checkIn = searchParams.get('checkIn') || todayISO()
  const checkOut = searchParams.get('checkOut') || addDaysISO(todayISO(), 2)
  const guests = Number(searchParams.get('guests') || 2)

  async function load() {
    setStatus('loading')
    const { data: hotelData, error: hotelError } = await getHotelBySlug(slug)
    if (hotelError || !hotelData) {
      setStatus('error')
      return
    }
    setHotel(hotelData)

    const [{ data: roomData }, { data: reviewData }] = await Promise.all([
      getRoomsForHotel(hotelData.id),
      getHotelReviews(hotelData.id),
    ])
    setRooms(roomData)
    setReviews(reviewData)
    setStatus('success')
  }

  useEffect(() => {
    load()
    setSelectedRoom(null)
    setActiveImage(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug])

  const datesValid = checkOut > checkIn && checkIn >= todayISO()

  useEffect(() => {
    let cancelled = false
    if (!rooms.length || !datesValid) {
      setAvailability({})
      return undefined
    }
    Promise.all(rooms.map((r) => checkRoomAvailability(r.id, checkIn, checkOut))).then((results) => {
      if (cancelled) return
      const map = {}
      rooms.forEach((r, i) => { map[r.id] = results[i].available })
      setAvailability(map)
    })
    return () => { cancelled = true }
  }, [rooms, checkIn, checkOut, datesValid])

  function roomProblem(room) {
    if (guests > room.capacity) return `Sleeps up to ${room.capacity} — you have ${guests} guests`
    if (availability[room.id] === false) return 'Sold out for these dates'
    return null
  }

  useEffect(() => {
    if (selectedRoom && roomProblem(selectedRoom)) setSelectedRoom(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availability, guests])

  function updateDates(key, value) {
    const next = new URLSearchParams(searchParams)
    next.set(key, value)
    if (key === 'checkIn' && value >= checkOut) next.set('checkOut', addDaysISO(value, 1))
    setSearchParams(next, { replace: true })
  }

  function handleContinue() {
    if (!selectedRoom || !datesValid) return
    const params = new URLSearchParams({
      room: selectedRoom.id,
      checkIn,
      checkOut,
      guests: String(guests),
    })
    navigate(`/booking?${params.toString()}`)
  }

  if (status === 'loading') return <PageLoader />
  if (status === 'error') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorState message="We couldn't find that hotel." onRetry={load} />
      </div>
    )
  }

  const images = hotel.images?.length ? hotel.images : [hotel.image_url]

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Gallery */}
      <div className="relative mb-6 aspect-[16/9] w-full overflow-hidden rounded-xl2 sm:aspect-[21/9]">
        <img src={images[activeImage]} alt={`${hotel.name} photo ${activeImage + 1}`} className="h-full w-full object-cover" />
        {images.length > 1 && (
          <>
            <button
              onClick={() => setActiveImage((i) => (i - 1 + images.length) % images.length)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-ink-900/50 text-ivory-100 backdrop-blur hover:bg-ink-900/70"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() => setActiveImage((i) => (i + 1) % images.length)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-ink-900/50 text-ivory-100 backdrop-blur hover:bg-ink-900/70"
            >
              <ChevronRight size={18} />
            </button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  aria-label={`Go to photo ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${i === activeImage ? 'w-6 bg-ivory-100' : 'w-1.5 bg-ivory-100/50'}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="flex flex-col gap-10 lg:flex-row">
        <div className="flex-1">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="mb-2 inline-block rounded-full bg-ink-50 px-3 py-1 text-xs font-medium text-ink-500 dark:bg-ink-700 dark:text-ivory-300">
                {hotel.hotel_type}
              </span>
              <h1 className="font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100 sm:text-3xl">
                {hotel.name}
              </h1>
              <p className="mt-1 flex items-center gap-1 text-sm text-ink-400 dark:text-ivory-400/60">
                <MapPin size={14} /> {hotel.location}
              </p>
            </div>
            <span className="flex items-center gap-1 rounded-full bg-pine-50 px-3 py-1.5 text-sm font-semibold text-pine-600 dark:bg-pine-700/30 dark:text-pine-200">
              <Star size={14} fill="currentColor" /> {hotel.rating} · {hotel.review_count} reviews
            </span>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-ink-600 dark:text-ivory-300">{hotel.description}</p>

          <div className="mt-5 flex flex-wrap gap-2">
            {hotel.amenities?.map((a) => (
              <span key={a} className="rounded-full bg-ink-50 px-3 py-1.5 text-xs text-ink-600 dark:bg-ink-700 dark:text-ivory-300">
                {a}
              </span>
            ))}
          </div>

          {/* Policies */}
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="card-surface flex items-start gap-3 p-4">
              <Clock size={18} className="mt-0.5 shrink-0 text-brass-500" />
              <div>
                <p className="text-xs font-semibold text-ink-800 dark:text-ivory-100">Check-in / Check-out</p>
                <p className="mt-0.5 text-xs text-ink-400 dark:text-ivory-400/60">
                  From {hotel.check_in_time} · Until {hotel.check_out_time}
                </p>
              </div>
            </div>
            <div className="card-surface flex items-start gap-3 p-4 sm:col-span-2">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-brass-500" />
              <div>
                <p className="text-xs font-semibold text-ink-800 dark:text-ivory-100">Cancellation policy</p>
                <p className="mt-0.5 text-xs text-ink-400 dark:text-ivory-400/60">{hotel.cancellation_policy}</p>
              </div>
            </div>
          </div>

          {/* Date/guest picker */}
          <div className="card-surface mt-8 flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="di" className="mb-1 flex items-center gap-1 text-xs font-medium text-ink-400 dark:text-ivory-400/60">
                <Calendar size={12} /> Check-in
              </label>
              <input id="di" type="date" min={todayISO()} value={checkIn} onChange={(e) => updateDates('checkIn', e.target.value)} className="input-field" />
            </div>
            <div className="flex-1">
              <label htmlFor="do" className="mb-1 flex items-center gap-1 text-xs font-medium text-ink-400 dark:text-ivory-400/60">
                <Calendar size={12} /> Check-out
              </label>
              <input id="do" type="date" min={addDaysISO(checkIn, 1)} value={checkOut} onChange={(e) => updateDates('checkOut', e.target.value)} className="input-field" />
            </div>
            <div className="w-full sm:w-28">
              <label htmlFor="g" className="mb-1 flex items-center gap-1 text-xs font-medium text-ink-400 dark:text-ivory-400/60">
                <Users size={12} /> Guests
              </label>
              <input id="g" type="number" min={1} max={12} value={guests} onChange={(e) => updateDates('guests', e.target.value)} className="input-field" />
            </div>
          </div>

          {/* Rooms */}
          <h2 className="mb-4 mt-10 font-display text-xl font-semibold text-ink-800 dark:text-ivory-100">Available rooms</h2>
          {rooms.length === 0 ? (
            <EmptyState title="No rooms configured yet" description="An admin needs to add rooms to this hotel." />
          ) : (
            <div className="flex flex-col gap-4">
              {rooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  selected={selectedRoom?.id === room.id}
                  onSelect={setSelectedRoom}
                  problem={roomProblem(room)}
                />
              ))}
            </div>
          )}

          {/* Reviews */}
          <h2 className="mb-4 mt-10 font-display text-xl font-semibold text-ink-800 dark:text-ivory-100">
            Guest reviews
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-ink-400 dark:text-ivory-400/60">No reviews yet — be the first to complete a stay here.</p>
          ) : (
            <div className="card-surface p-4">
              {reviews.map((r) => <ReviewCard key={r.id} review={r} />)}
            </div>
          )}
        </div>

        {/* Sticky booking summary */}
        <aside className="lg:w-80 lg:shrink-0">
          <div className="card-surface sticky top-24 flex flex-col gap-3 p-5">
            <h3 className="font-display text-base font-semibold text-ink-800 dark:text-ivory-100">Your stay</h3>
            <div className="flex justify-between text-sm text-ink-500 dark:text-ivory-300">
              <span>Dates</span>
              <span>{formatDate(checkIn)} → {formatDate(checkOut)}</span>
            </div>
            <div className="flex justify-between text-sm text-ink-500 dark:text-ivory-300">
              <span>Guests</span>
              <span>{guests}</span>
            </div>
            <div className="flex justify-between text-sm text-ink-500 dark:text-ivory-300">
              <span>Room</span>
              <span>{selectedRoom ? `${selectedRoom.room_type}` : 'Not selected'}</span>
            </div>
            <button onClick={handleContinue} disabled={!selectedRoom || !datesValid} className="btn-primary mt-2 w-full">
              Continue to book
            </button>
            {!datesValid && (
              <p className="text-center text-xs text-red-600">Check-out must be after check-in, and check-in cannot be in the past.</p>
            )}
            {!selectedRoom && datesValid && (
              <p className="text-center text-xs text-ink-400 dark:text-ivory-400/60">Select a room above to continue.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
