import { useState } from 'react'
import toast from 'react-hot-toast'
import Modal from '../ui/Modal'
import { adminCreateRoom, adminUpdateRoom } from '../../services/adminService'

const ROOM_TYPES = ['Standard', 'Deluxe', 'Suite', 'Family']
const ALL_AMENITIES = ['WiFi', 'AC', 'TV', 'Mini Fridge', 'Balcony', 'Bathtub', 'Living Area', 'Sofa Bed']

export default function RoomFormModal({ room, hotels, onClose, onSaved }) {
  const isEdit = !!room
  const [form, setForm] = useState({
    hotel_id: room?.hotel_id || hotels[0]?.id || '',
    room_number: room?.room_number || '',
    room_type: room?.room_type || 'Standard',
    price_per_night: room?.price_per_night || '',
    capacity: room?.capacity || 2,
    bed_type: room?.bed_type || 'Queen Bed',
    amenities: room?.amenities || [],
    image_url: room?.image_url || '',
    total_units: room?.total_units || 1,
    is_available: room?.is_available ?? true,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function toggleAmenity(a) {
    setForm((f) => ({
      ...f,
      amenities: f.amenities.includes(a) ? f.amenities.filter((x) => x !== a) : [...f.amenities, a],
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.hotel_id || !form.room_number.trim() || !form.price_per_night || !form.image_url.trim()) {
      setError('Hotel, room number, price and an image URL are required.')
      return
    }
    setError('')
    setSaving(true)

    const payload = {
      ...form,
      price_per_night: Number(form.price_per_night),
      capacity: Number(form.capacity),
      total_units: Number(form.total_units),
    }
    const { error: saveError } = isEdit
      ? await adminUpdateRoom(room.id, payload)
      : await adminCreateRoom(payload)

    setSaving(false)
    if (saveError) {
      toast.error(saveError.message || 'Could not save room.')
      return
    }
    toast.success(isEdit ? 'Room updated.' : 'Room created.')
    onSaved()
    onClose()
  }

  return (
    <Modal title={isEdit ? 'Edit Room' : 'Add Room'} onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Hotel</label>
          <select value={form.hotel_id} onChange={(e) => setForm({ ...form, hotel_id: e.target.value })} className="input-field">
            {hotels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Room number</label>
          <input value={form.room_number} onChange={(e) => setForm({ ...form, room_number: e.target.value })} className="input-field" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Room type</label>
          <select value={form.room_type} onChange={(e) => setForm({ ...form, room_type: e.target.value })} className="input-field">
            {ROOM_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Price per night (₹)</label>
          <input type="number" min={1} value={form.price_per_night} onChange={(e) => setForm({ ...form, price_per_night: e.target.value })} className="input-field" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Capacity (guests)</label>
          <input type="number" min={1} value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="input-field" />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Bed type</label>
          <input value={form.bed_type} onChange={(e) => setForm({ ...form, bed_type: e.target.value })} className="input-field" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Total units available</label>
          <input type="number" min={1} value={form.total_units} onChange={(e) => setForm({ ...form, total_units: e.target.value })} className="input-field" />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Image URL</label>
          <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="input-field" placeholder="https://…" />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Amenities</label>
          <div className="flex flex-wrap gap-2">
            {ALL_AMENITIES.map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => toggleAmenity(a)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  form.amenities.includes(a)
                    ? 'bg-ink-800 text-ivory-100 dark:bg-brass-400 dark:text-ink-900'
                    : 'bg-ink-50 text-ink-600 dark:bg-ink-600 dark:text-ivory-300'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-ink-600 dark:text-ivory-300 sm:col-span-2">
          <input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} className="h-4 w-4 rounded" />
          Available for booking
        </label>

        {error && <p className="text-xs text-red-600 sm:col-span-2">{error}</p>}

        <button type="submit" disabled={saving} className="btn-primary sm:col-span-2">
          {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create room'}
        </button>
      </form>
    </Modal>
  )
}
