import { useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'

const HOTEL_TYPES = ['Hotel', 'Resort', 'Villa', 'Homestay', 'Business Hotel']
const ROOM_TYPES = ['Standard', 'Deluxe', 'Suite', 'Family']
const AMENITIES = ['WiFi', 'Breakfast', 'Parking', 'Pool', 'Gym', 'AC', 'Restaurant', 'Room Service']

function FilterBody({ filters, onChange }) {
  function toggleArrayValue(key, value) {
    const current = filters[key] || []
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
    onChange({ ...filters, [key]: next })
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="mb-2 text-sm font-semibold text-ink-800 dark:text-ivory-100">Price range (per night)</p>
        <div className="flex items-center gap-3">
          <input
            type="number"
            min={0}
            placeholder="Min"
            value={filters.minPrice || ''}
            onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
            className="input-field"
          />
          <span className="text-ink-300">–</span>
          <input
            type="number"
            min={0}
            placeholder="Max"
            value={filters.maxPrice || ''}
            onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
            className="input-field"
          />
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-ink-800 dark:text-ivory-100">Minimum rating</p>
        <div className="flex flex-wrap gap-2">
          {[3, 3.5, 4, 4.5].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onChange({ ...filters, minRating: filters.minRating === r ? null : r })}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                filters.minRating === r
                  ? 'bg-ink-800 text-ivory-100 dark:bg-brass-400 dark:text-ink-900'
                  : 'bg-ink-50 text-ink-600 dark:bg-ink-600 dark:text-ivory-300'
              }`}
            >
              {r}+ ★
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-ink-800 dark:text-ivory-100">Hotel type</p>
        <div className="flex flex-wrap gap-2">
          {HOTEL_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => onChange({ ...filters, hotelType: filters.hotelType === t ? null : t })}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                filters.hotelType === t
                  ? 'bg-ink-800 text-ivory-100 dark:bg-brass-400 dark:text-ink-900'
                  : 'bg-ink-50 text-ink-600 dark:bg-ink-600 dark:text-ivory-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-ink-800 dark:text-ivory-100">Room type</p>
        <div className="flex flex-wrap gap-2">
          {ROOM_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => toggleArrayValue('roomTypes', t)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                filters.roomTypes?.includes(t)
                  ? 'bg-ink-800 text-ivory-100 dark:bg-brass-400 dark:text-ink-900'
                  : 'bg-ink-50 text-ink-600 dark:bg-ink-600 dark:text-ivory-300'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-ink-800 dark:text-ivory-100">Amenities</p>
        <div className="flex flex-wrap gap-2">
          {AMENITIES.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => toggleArrayValue('amenities', a)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                filters.amenities?.includes(a)
                  ? 'bg-ink-800 text-ivory-100 dark:bg-brass-400 dark:text-ink-900'
                  : 'bg-ink-50 text-ink-600 dark:bg-ink-600 dark:text-ivory-300'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function FilterPanel({ filters, onChange, onClear }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="card-surface hidden h-fit flex-col gap-4 p-5 lg:flex lg:w-72 lg:shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-ink-800 dark:text-ivory-100">Filters</h2>
          <button onClick={onClear} className="text-xs font-medium text-brass-500 hover:underline">
            Clear all
          </button>
        </div>
        <FilterBody filters={filters} onChange={onChange} />
      </aside>

      {/* Mobile trigger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="btn-secondary mb-4 w-full lg:hidden"
      >
        <SlidersHorizontal size={15} /> Filters
      </button>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink-900/40" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-ivory-100 p-5 pb-24 shadow-lift dark:bg-ink-800">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-ink-800 dark:text-ivory-100">Filters</h2>
              <button onClick={() => setMobileOpen(false)} aria-label="Close filters" className="text-ink-500 dark:text-ivory-300">
                <X size={20} />
              </button>
            </div>
            <FilterBody filters={filters} onChange={onChange} />
            <div className="mt-6 flex gap-3">
              <button onClick={onClear} className="btn-secondary flex-1">Clear all</button>
              <button onClick={() => setMobileOpen(false)} className="btn-primary flex-1">Show results</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
