import { Users, BedDouble } from 'lucide-react'
import { formatCurrency } from '../../utils/format'

export default function RoomCard({ room, onSelect, selected, problem }) {
  return (
    <div
      className={`flex flex-col gap-4 rounded-xl2 border p-4 transition sm:flex-row ${
        selected
          ? 'border-brass-400 bg-brass-50/40 dark:bg-brass-700/10'
          : 'border-ink-100/60 bg-ivory-100 dark:border-ink-600 dark:bg-ink-700'
      }`}
    >
      <img
        src={room.image_url}
        alt={room.room_type}
        loading="lazy"
        className="h-40 w-full shrink-0 rounded-xl object-cover sm:h-auto sm:w-44"
      />

      <div className="flex flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-ink-800 dark:text-ivory-100">
              {room.room_type} Room
            </h3>
            <p className="text-xs text-ink-400 dark:text-ivory-400/60">Room {room.room_number}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-ink-500 dark:text-ivory-300">
          <span className="flex items-center gap-1"><Users size={13} /> Up to {room.capacity} guests</span>
          <span className="flex items-center gap-1"><BedDouble size={13} /> {room.bed_type}</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {room.amenities?.map((a) => (
            <span key={a} className="rounded-full bg-ink-50 px-2 py-1 text-[11px] text-ink-500 dark:bg-ink-600 dark:text-ivory-300">
              {a}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <p className="font-display text-lg font-semibold text-ink-800 dark:text-ivory-100">
              {formatCurrency(room.price_per_night)}
            </p>
            <p className="text-[11px] text-ink-400 dark:text-ivory-400/60">per night, taxes extra</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            {problem && <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300">{problem}</p>}
            <button
              onClick={() => onSelect(room)}
              disabled={!!problem}
              className={selected ? 'btn-secondary !px-4 !py-2 !text-xs' : 'btn-primary !px-4 !py-2 !text-xs'}
            >
              {problem ? 'Unavailable' : selected ? 'Selected' : 'Select Room'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
