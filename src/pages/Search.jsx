import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import HotelCard from '../components/hotels/HotelCard'
import HotelCardSkeleton from '../components/hotels/HotelCardSkeleton'
import FilterPanel from '../components/hotels/FilterPanel'
import SearchPanel from '../components/hotels/SearchPanel'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import { searchHotels, getRoomsSummary } from '../services/hotelService'
import { formatDate } from '../utils/format'

const SORT_OPTIONS = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
  { value: 'rating', label: 'Rating' },
]

export default function Search() {
  const [searchParams] = useSearchParams()
  const city = searchParams.get('city') || ''
  const checkIn = searchParams.get('checkIn')
  const checkOut = searchParams.get('checkOut')
  const guests = searchParams.get('guests')

  const carryQuery = checkIn && checkOut ? `?${new URLSearchParams({ checkIn, checkOut, guests: guests || '2' }).toString()}` : ''

  const [status, setStatus] = useState('loading')
  const [hotels, setHotels] = useState([])
  const [roomsSummary, setRoomsSummary] = useState({})
  const [sort, setSort] = useState('recommended')
  const [filters, setFilters] = useState({
    minPrice: '', maxPrice: '', minRating: null, hotelType: null, roomTypes: [], amenities: [],
  })

  async function load() {
    setStatus('loading')
    const { data, error } = await searchHotels({ city, sort: 'rating' })
    if (error) {
      setStatus('error')
      return
    }
    setHotels(data)
    const { data: summary } = await getRoomsSummary(data.map((h) => h.id))
    setRoomsSummary(summary)
    setStatus(data.length ? 'success' : 'empty')
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city])

  const filtered = useMemo(() => {
    let list = hotels.filter((h) => {
      const summary = roomsSummary[h.id]
      if (filters.minRating && h.rating < filters.minRating) return false
      if (filters.hotelType && h.hotel_type !== filters.hotelType) return false
      if (filters.amenities?.length && !filters.amenities.every((a) => h.amenities?.includes(a))) return false

      if (guests && summary && summary.maxCapacity < Number(guests)) return false
      if (!summary) return !filters.minPrice && !filters.maxPrice && !filters.roomTypes?.length
      if (filters.minPrice && summary.minPrice < Number(filters.minPrice)) return false
      if (filters.maxPrice && summary.minPrice > Number(filters.maxPrice)) return false
      if (filters.roomTypes?.length && !filters.roomTypes.some((rt) => summary.roomTypes.has(rt))) return false
      return true
    })

    switch (sort) {
      case 'price_low':
        list = [...list].sort((a, b) => (roomsSummary[a.id]?.minPrice ?? Infinity) - (roomsSummary[b.id]?.minPrice ?? Infinity))
        break
      case 'price_high':
        list = [...list].sort((a, b) => (roomsSummary[b.id]?.minPrice ?? 0) - (roomsSummary[a.id]?.minPrice ?? 0))
        break
      case 'rating':
        list = [...list].sort((a, b) => b.rating - a.rating)
        break
      default:
        break
    }
    return list
  }, [hotels, roomsSummary, filters, sort, guests])

  function clearFilters() {
    setFilters({ minPrice: '', maxPrice: '', minRating: null, hotelType: null, roomTypes: [], amenities: [] })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <SearchPanel />
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-xl font-semibold text-ink-800 dark:text-ivory-100">
            {city ? `Hotels in ${city}` : 'All hotels'}
          </h1>
          <p className="text-xs text-ink-400 dark:text-ivory-400/60">
            {checkIn && checkOut ? `${formatDate(checkIn)} → ${formatDate(checkOut)} · ${guests || 1} guest(s)` : 'Pick your dates on a hotel page'}
            {status === 'success' && ` · ${filtered.length} result${filtered.length === 1 ? '' : 's'}`}
          </p>
        </div>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="input-field w-auto py-2 text-sm"
          aria-label="Sort results"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <FilterPanel filters={filters} onChange={setFilters} onClear={clearFilters} />

        <div className="flex-1">
          {status === 'loading' && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <HotelCardSkeleton key={i} />)}
            </div>
          )}

          {status === 'error' && <ErrorState message="Couldn't load hotels right now." onRetry={load} />}

          {status === 'empty' && (
            <EmptyState
              icon={SearchX}
              title="No hotels found"
              description="Try a different destination, or clear the destination to see every hotel."
            />
          )}

          {status === 'success' && filtered.length === 0 && (
            <EmptyState
              icon={SearchX}
              title="No hotels match your filters"
              description="Try widening your price range or clearing a filter."
              action={<button onClick={clearFilters} className="btn-secondary mt-2">Clear filters</button>}
            />
          )}

          {status === 'success' && filtered.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((hotel) => (
                <HotelCard key={hotel.id} hotel={hotel} startingPrice={roomsSummary[hotel.id]?.minPrice} query={carryQuery} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
