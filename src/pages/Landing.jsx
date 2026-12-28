import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Wifi, Coffee, Waves, Dumbbell, ParkingCircle, UtensilsCrossed, Star, ShieldCheck, BadgePercent, Clock } from 'lucide-react'
import SearchPanel from '../components/hotels/SearchPanel'
import HotelCard from '../components/hotels/HotelCard'
import HotelCardSkeleton from '../components/hotels/HotelCardSkeleton'
import ErrorState from '../components/ui/ErrorState'
import { getFeaturedHotels, getStartingPrices } from '../services/hotelService'
import { DESTINATION_PHOTOS } from '../lib/images'

const destinations = [
  { city: 'Goa', tagline: 'Beach resorts & backwaters', img: 'palm-cove' },
  { city: 'Bengaluru', tagline: 'Boutique stays, city energy', img: 'alcove-residency' },
  { city: 'Kochi', tagline: 'Villas over the backwaters', img: 'backwater-palm' },
  { city: 'Ooty', tagline: 'Cottages in the hills', img: 'nilgiri-mist' },
]

const amenities = [
  { icon: Wifi, label: 'Free WiFi' },
  { icon: Coffee, label: 'Breakfast included' },
  { icon: Waves, label: 'Pool access' },
  { icon: Dumbbell, label: 'Fitness centre' },
  { icon: ParkingCircle, label: 'Free parking' },
  { icon: UtensilsCrossed, label: 'On-site dining' },
]

const stats = [
  { value: '500+', label: 'Hotels onboarded' },
  { value: '25K+', label: 'Stays booked' },
  { value: '8', label: 'Indian cities' },
  { value: '4.6', label: 'Average rating' },
]

const testimonials = [
  {
    name: 'Ananya R.',
    stay: 'Palm Cove Resort, Goa',
    quote: 'Booking took two minutes and the room matched the photos exactly. No surprises at check-in.',
  },
  {
    name: 'Vikram S.',
    stay: 'Golconda Grand, Hyderabad',
    quote: 'Used it for a work trip — the cancellation policy was clear upfront, which is rare.',
  },
  {
    name: 'Meera P.',
    stay: 'Backwater Palm Villa, Kochi',
    quote: 'The villa was exactly as described. Loved that I could see real availability before paying anything.',
  },
]

export default function Landing() {
  const [hotels, setHotels] = useState([])
  const [prices, setPrices] = useState({})
  const [status, setStatus] = useState('loading') // loading | success | empty | error

  async function loadFeatured() {
    setStatus('loading')
    const { data, error } = await getFeaturedHotels(6)
    if (error) {
      setStatus('error')
      return
    }
    if (!data.length) {
      setStatus('empty')
      return
    }
    setHotels(data)
    const { data: priceMap } = await getStartingPrices(data.map((h) => h.id))
    setPrices(priceMap)
    setStatus('success')
  }

  useEffect(() => {
    loadFeatured()
  }, [])

  return (
    <div>
      {/* ---------------- HERO ---------------- */}
      <section className="relative overflow-hidden bg-ink-800 dark:bg-ink-950">
        <div className="absolute inset-0 bg-grain" />
        <div className="absolute -top-24 right-0 h-96 w-96 rounded-full bg-brass-400/10 blur-3xl" />
        <div className="absolute -bottom-32 left-0 h-96 w-96 rounded-full bg-pine-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pb-24 sm:pt-24 lg:px-8">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-ivory-100/15 bg-ivory-100/5 px-4 py-1.5 text-xs font-medium text-brass-300">
            <Star size={12} fill="currentColor" /> Rated 4.6 across 25,000+ stays
          </p>
          <h1 className="max-w-2xl font-display text-4xl font-medium leading-[1.1] text-ivory-100 sm:text-5xl lg:text-6xl">
            Stay somewhere <span className="italic text-brass-300">worth remembering.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base text-ivory-300/70">
            LuxeStay finds you real availability across India's most characterful hotels, resorts and villas — no fake bookings, no hidden fees.
          </p>

          <div className="relative mt-10">
            <SearchPanel />
          </div>
        </div>
      </section>

      {/* ---------------- STATS ---------------- */}
      <section className="border-b border-ink-100/60 bg-ivory-200 py-8 dark:border-ink-600 dark:bg-ink-800">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:grid-cols-4 sm:px-6 lg:px-8">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100 sm:text-3xl">{s.value}</p>
              <p className="mt-1 text-xs text-ink-400 dark:text-ivory-400/60">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- POPULAR DESTINATIONS ---------------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100 sm:text-3xl">
          Popular destinations
        </h2>
        <p className="mt-2 text-sm text-ink-400 dark:text-ivory-400/60">Where LuxeStay travellers are heading this month.</p>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {destinations.map((d) => (
            <Link
              key={d.city}
              to={`/search?city=${encodeURIComponent(d.city)}`}
              className="group relative aspect-[3/4] overflow-hidden rounded-xl2 shadow-card"
            >
              <img
                src={DESTINATION_PHOTOS[d.city]}
                alt={d.city}
                loading="lazy"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/10 to-transparent" />
              <div className="absolute bottom-0 left-0 p-4 text-ivory-100">
                <p className="font-display text-lg font-semibold">{d.city}</p>
                <p className="text-xs text-ivory-200/80">{d.tagline}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------- FEATURED HOTELS ---------------- */}
      <section className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100 sm:text-3xl">
              Featured hotels
            </h2>
            <p className="mt-2 text-sm text-ink-400 dark:text-ivory-400/60">Highest-rated stays, handpicked this week.</p>
          </div>
          <Link to="/search" className="hidden text-sm font-semibold text-brass-500 hover:underline sm:block">
            View all →
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {status === 'loading' &&
            Array.from({ length: 6 }).map((_, i) => <HotelCardSkeleton key={i} />)}

          {status === 'error' && (
            <div className="col-span-full">
              <ErrorState message="Couldn't load featured hotels right now." onRetry={loadFeatured} />
            </div>
          )}

          {status === 'empty' && (
            <div className="col-span-full">
              <ErrorState message="No hotels are live yet — add hotels from the admin panel or run supabase-seed.sql." />
            </div>
          )}

          {status === 'success' &&
            hotels.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} startingPrice={prices[hotel.id]} />
            ))}
        </div>
      </section>

      {/* ---------------- OFFERS BANNER ---------------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { code: 'SUMMER20', desc: '20% off summer stays', icon: BadgePercent },
            { code: 'FIRSTBOOKING', desc: '15% off your first booking', icon: ShieldCheck },
            { code: 'WEEKEND15', desc: '15% off weekend getaways', icon: Clock },
          ].map((offer) => (
            <div key={offer.code} className="card-surface flex items-center gap-4 p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brass-50 text-brass-500 dark:bg-brass-700/20 dark:text-brass-300">
                <offer.icon size={20} />
              </div>
              <div>
                <p className="font-mono text-sm font-semibold tracking-wide text-ink-800 dark:text-ivory-100">{offer.code}</p>
                <p className="text-xs text-ink-400 dark:text-ivory-400/60">{offer.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- AMENITIES ---------------- */}
      <section className="bg-ink-800 py-16 dark:bg-ink-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-semibold text-ivory-100 sm:text-3xl">Every stay, well equipped</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {amenities.map((a) => (
              <div key={a.label} className="flex flex-col items-center gap-2 rounded-xl2 border border-ivory-100/10 bg-ivory-100/5 p-5 text-center">
                <a.icon size={22} className="text-brass-300" strokeWidth={1.5} />
                <p className="text-xs text-ivory-200/80">{a.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- REVIEWS ---------------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100 sm:text-3xl">
          What guests are saying
        </h2>
        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          {testimonials.map((t) => (
            <div key={t.name} className="card-surface flex flex-col gap-3 p-5">
              <div className="flex gap-0.5 text-brass-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={14} fill="currentColor" />
                ))}
              </div>
              <p className="text-sm text-ink-600 dark:text-ivory-300">"{t.quote}"</p>
              <div className="mt-auto pt-2">
                <p className="text-sm font-semibold text-ink-800 dark:text-ivory-100">{t.name}</p>
                <p className="text-xs text-ink-400 dark:text-ivory-400/60">{t.stay}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
