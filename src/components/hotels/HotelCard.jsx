import { Link } from 'react-router-dom'
import { Star, MapPin } from 'lucide-react'
import { formatCurrency } from '../../utils/format'

export default function HotelCard({ hotel, startingPrice, query = '' }) {
  return (
    <Link
      to={`/hotel/${hotel.slug}${query}`}
      className="group flex flex-col overflow-hidden rounded-xl2 border border-ink-100/60 bg-ivory-100 shadow-card transition hover:shadow-lift dark:border-ink-600 dark:bg-ink-700"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <img
          src={hotel.image_url}
          alt={hotel.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-ink-900/80 px-3 py-1 text-[11px] font-medium text-ivory-100 backdrop-blur">
          {hotel.hotel_type}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-base font-semibold leading-snug text-ink-800 dark:text-ivory-100">
            {hotel.name}
          </h3>
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-pine-50 px-2 py-1 text-xs font-semibold text-pine-600 dark:bg-pine-700/30 dark:text-pine-200">
            <Star size={12} fill="currentColor" /> {hotel.rating}
          </span>
        </div>

        <p className="flex items-center gap-1 text-xs text-ink-400 dark:text-ivory-400/60">
          <MapPin size={13} /> {hotel.location}
        </p>

        <p className="text-xs text-ink-400 dark:text-ivory-400/60">
          {hotel.review_count} review{hotel.review_count === 1 ? '' : 's'}
        </p>

        <div className="mt-1 flex flex-wrap gap-1.5">
          {hotel.amenities?.slice(0, 3).map((a) => (
            <span
              key={a}
              className="rounded-full bg-ink-50 px-2 py-1 text-[11px] text-ink-500 dark:bg-ink-600 dark:text-ivory-300"
            >
              {a}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-end justify-between pt-3">
          <div>
            <p className="text-[11px] text-ink-400 dark:text-ivory-400/60">Starting from</p>
            <p className="font-display text-lg font-semibold text-ink-800 dark:text-ivory-100">
              {startingPrice ? formatCurrency(startingPrice) : '—'}
              <span className="text-xs font-normal text-ink-400 dark:text-ivory-400/60"> / night</span>
            </p>
          </div>
          <span className="btn-primary !px-4 !py-2 !text-xs">View Rooms</span>
        </div>
      </div>
    </Link>
  )
}
