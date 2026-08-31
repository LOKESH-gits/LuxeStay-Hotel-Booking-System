import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import PageLoader from '../../components/ui/PageLoader'
import ErrorState from '../../components/ui/ErrorState'
import EmptyState from '../../components/ui/EmptyState'
import RoomFormModal from '../../components/admin/RoomFormModal'
import { adminListRooms, adminDeleteRoom, adminUpdateRoom, adminListHotels } from '../../services/adminService'
import { formatCurrency } from '../../utils/format'

export default function AdminRooms() {
  const [status, setStatus] = useState('loading')
  const [rooms, setRooms] = useState([])
  const [hotels, setHotels] = useState([])
  const [hotelFilter, setHotelFilter] = useState('')
  const [modalRoom, setModalRoom] = useState(null)
  const [showModal, setShowModal] = useState(false)

  async function load() {
    setStatus('loading')
    const [{ data: roomData, error }, { data: hotelData }] = await Promise.all([
      adminListRooms(hotelFilter || undefined),
      adminListHotels(),
    ])
    if (error) {
      setStatus('error')
      return
    }
    setRooms(roomData)
    setHotels(hotelData)
    setStatus('success')
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hotelFilter])

  async function handleDelete(room) {
    if (!window.confirm(`Delete room ${room.room_number}? This cannot be undone.`)) return
    const { error } = await adminDeleteRoom(room.id)
    if (error) {
      toast.error(error.message || 'Could not delete room (it may have existing bookings).')
      return
    }
    toast.success('Room deleted.')
    load()
  }

  async function toggleAvailability(room) {
    const { error } = await adminUpdateRoom(room.id, { is_available: !room.is_available })
    if (error) {
      toast.error('Could not update availability.')
      return
    }
    load()
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">Rooms</h1>
        <div className="flex items-center gap-2">
          <select value={hotelFilter} onChange={(e) => setHotelFilter(e.target.value)} className="input-field w-auto py-2 text-sm">
            <option value="">All hotels</option>
            {hotels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
          <button onClick={() => { setModalRoom(null); setShowModal(true) }} className="btn-primary !px-4 !py-2 !text-sm">
            <Plus size={16} /> Add Room
          </button>
        </div>
      </div>

      {status === 'loading' && <PageLoader />}
      {status === 'error' && <ErrorState message="Couldn't load rooms." onRetry={load} />}
      {status === 'success' && rooms.length === 0 && <EmptyState title="No rooms found" description="Add a room to get started." />}

      {status === 'success' && rooms.length > 0 && (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-left text-xs text-ink-400 dark:border-ink-600 dark:text-ivory-400/60">
                <th className="p-4 font-medium">Room</th>
                <th className="p-4 font-medium">Hotel</th>
                <th className="p-4 font-medium">Type</th>
                <th className="p-4 font-medium">Price / night</th>
                <th className="p-4 font-medium">Units</th>
                <th className="p-4 font-medium">Available</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.id} className="border-b border-ink-100/60 last:border-0 dark:border-ink-600">
                  <td className="p-4 font-medium text-ink-800 dark:text-ivory-100">#{r.room_number}</td>
                  <td className="p-4 text-ink-500 dark:text-ivory-300">{r.hotels?.name}</td>
                  <td className="p-4 text-ink-500 dark:text-ivory-300">{r.room_type}</td>
                  <td className="p-4 text-ink-500 dark:text-ivory-300">{formatCurrency(r.price_per_night)}</td>
                  <td className="p-4 text-ink-500 dark:text-ivory-300">{r.total_units}</td>
                  <td className="p-4">
                    <button
                      onClick={() => toggleAvailability(r)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${r.is_available ? 'bg-pine-50 text-pine-600 dark:bg-pine-700/30 dark:text-pine-200' : 'bg-ink-100 text-ink-500 dark:bg-ink-600 dark:text-ivory-300'}`}
                    >
                      {r.is_available ? 'Available' : 'Unavailable'}
                    </button>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => { setModalRoom(r); setShowModal(true) }} aria-label="Edit room" className="rounded-lg p-2 text-ink-500 hover:bg-ink-50 dark:text-ivory-300 dark:hover:bg-ink-600">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => handleDelete(r)} aria-label="Delete room" className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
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
        <RoomFormModal room={modalRoom} hotels={hotels} onClose={() => setShowModal(false)} onSaved={load} />
      )}
    </div>
  )
}
