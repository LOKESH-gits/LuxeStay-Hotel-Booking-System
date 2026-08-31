import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import PageLoader from '../../components/ui/PageLoader'
import ErrorState from '../../components/ui/ErrorState'
import EmptyState from '../../components/ui/EmptyState'
import HotelFormModal from '../../components/admin/HotelFormModal'
import { adminListHotels, adminDeleteHotel } from '../../services/adminService'

export default function AdminHotels() {
  const [status, setStatus] = useState('loading')
  const [hotels, setHotels] = useState([])
  const [modalHotel, setModalHotel] = useState(null)
  const [showModal, setShowModal] = useState(false)

  async function load() {
    setStatus('loading')
    const { data, error } = await adminListHotels()
    if (error) {
      setStatus('error')
      return
    }
    setHotels(data)
    setStatus('success')
  }

  useEffect(() => {
    load()
  }, [])

  async function handleDelete(hotel) {
    if (!window.confirm(`Delete "${hotel.name}"? This also removes its rooms and bookings history references.`)) return
    const { error } = await adminDeleteHotel(hotel.id)
    if (error) {
      toast.error(error.message || 'Could not delete hotel (it may have existing bookings).')
      return
    }
    toast.success('Hotel deleted.')
    load()
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">Hotels</h1>
        <button onClick={() => { setModalHotel(null); setShowModal(true) }} className="btn-primary !px-4 !py-2 !text-sm">
          <Plus size={16} /> Add Hotel
        </button>
      </div>

      {status === 'loading' && <PageLoader />}
      {status === 'error' && <ErrorState message="Couldn't load hotels." onRetry={load} />}
      {status === 'success' && hotels.length === 0 && (
        <EmptyState title="No hotels yet" description="Add your first hotel to get started." />
      )}

      {status === 'success' && hotels.length > 0 && (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-left text-xs text-ink-400 dark:border-ink-600 dark:text-ivory-400/60">
                <th className="p-4 font-medium">Hotel</th>
                <th className="p-4 font-medium">City</th>
                <th className="p-4 font-medium">Type</th>
                <th className="p-4 font-medium">Rating</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {hotels.map((h) => (
                <tr key={h.id} className="border-b border-ink-100/60 last:border-0 dark:border-ink-600">
                  <td className="flex items-center gap-3 p-4">
                    <img src={h.image_url} alt="" className="h-10 w-12 rounded-lg object-cover" />
                    <span className="font-medium text-ink-800 dark:text-ivory-100">{h.name}</span>
                  </td>
                  <td className="p-4 text-ink-500 dark:text-ivory-300">{h.city}</td>
                  <td className="p-4 text-ink-500 dark:text-ivory-300">{h.hotel_type}</td>
                  <td className="p-4">
                    <span className="flex items-center gap-1 text-ink-600 dark:text-ivory-200">
                      <Star size={13} className="text-brass-400" fill="currentColor" /> {h.rating}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${h.is_active ? 'bg-pine-50 text-pine-600 dark:bg-pine-700/30 dark:text-pine-200' : 'bg-ink-100 text-ink-500 dark:bg-ink-600 dark:text-ivory-300'}`}>
                      {h.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => { setModalHotel(h); setShowModal(true) }} aria-label="Edit hotel" className="rounded-lg p-2 text-ink-500 hover:bg-ink-50 dark:text-ivory-300 dark:hover:bg-ink-600">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => handleDelete(h)} aria-label="Delete hotel" className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <HotelFormModal hotel={modalHotel} onClose={() => setShowModal(false)} onSaved={load} />
      )}
    </div>
  )
}
