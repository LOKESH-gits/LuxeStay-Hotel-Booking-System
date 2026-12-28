import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { MapPin, Calendar, Users, Search } from 'lucide-react'
import { todayISO, addDaysISO } from '../../utils/format'

export default function SearchPanel({ className = '' }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [destination, setDestination] = useState(params.get('city') || '')
  const [checkIn, setCheckIn] = useState(params.get('checkIn') || todayISO())
  const [checkOut, setCheckOut] = useState(params.get('checkOut') || addDaysISO(todayISO(), 2))
  const [guests, setGuests] = useState(Number(params.get('guests')) || 2)
  const [error, setError] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (!checkIn || !checkOut || checkIn < todayISO()) {
      setError('Please choose valid future dates.')
      return
    }
    if (checkOut <= checkIn) {
      setError('Check-out date must be after check-in date.')
      return
    }
    setError('')
    const params = new URLSearchParams({
      city: destination.trim(),
      checkIn,
      checkOut,
      guests: String(guests),
    })
    navigate(`/search?${params.toString()}`)
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`card-surface flex flex-col gap-3 p-4 sm:p-5 md:flex-row md:items-end md:gap-3 md:p-3 ${className}`}
    >
      <div className="flex-1">
        <label htmlFor="destination" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-ink-400 dark:text-ivory-400/60">
          <MapPin size={13} /> Destination
        </label>
        <input
          id="destination"
          type="text"
          placeholder="City — e.g. Goa, Kochi, Mumbai"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          className="input-field md:border-0 md:bg-transparent md:px-2 md:focus:ring-0"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 md:flex md:flex-1">
        <div className="flex-1">
          <label htmlFor="checkin" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-ink-400 dark:text-ivory-400/60">
            <Calendar size={13} /> Check-in
          </label>
          <input
            id="checkin"
            type="date"
            min={todayISO()}
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="input-field md:border-0 md:bg-transparent md:px-2 md:focus:ring-0"
          />
        </div>
        <div className="flex-1">
          <label htmlFor="checkout" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-ink-400 dark:text-ivory-400/60">
            <Calendar size={13} /> Check-out
          </label>
          <input
            id="checkout"
            type="date"
            min={addDaysISO(checkIn, 1)}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="input-field md:border-0 md:bg-transparent md:px-2 md:focus:ring-0"
          />
        </div>
      </div>

      <div className="w-full md:w-32">
        <label htmlFor="guests" className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-ink-400 dark:text-ivory-400/60">
          <Users size={13} /> Guests
        </label>
        <input
          id="guests"
          type="number"
          min={1}
          max={12}
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
          className="input-field md:border-0 md:bg-transparent md:px-2 md:focus:ring-0"
        />
      </div>

      <button type="submit" className="btn-primary w-full md:w-auto">
        <Search size={16} /> Search Hotels
      </button>

      {error && <p className="text-xs font-medium text-red-600 md:absolute md:-bottom-6">{error}</p>}
    </form>
  )
}
