import { useState } from 'react'
import toast from 'react-hot-toast'
import Modal from '../ui/Modal'
import { adminCreateHotel, adminUpdateHotel } from '../../services/adminService'

const HOTEL_TYPES = ['Hotel', 'Resort', 'Villa', 'Homestay', 'Business Hotel']
const ALL_AMENITIES = ['WiFi', 'Breakfast', 'Parking', 'Pool', 'Gym', 'AC', 'Restaurant', 'Room Service']

function slugify(name) {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export default function HotelFormModal({ hotel, onClose, onSaved }) {
  const isEdit = !!hotel
  const [form, setForm] = useState({
    name: hotel?.name || '',
    city: hotel?.city || '',
    location: hotel?.location || '',
    address: hotel?.address || '',
    description: hotel?.description || '',
    hotel_type: hotel?.hotel_type || 'Hotel',
    amenities: hotel?.amenities || [],
    image_url: hotel?.image_url || '',
    check_in_time: hotel?.check_in_time || '13:00',
    check_out_time: hotel?.check_out_time || '11:00',
    cancellation_policy: hotel?.cancellation_policy || 'Free cancellation up to 24 hours before check-in.',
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
    if (!form.name.trim() || !form.city.trim() || !form.address.trim() || !form.image_url.trim()) {
      setError('Name, city, address, and an image URL are required.')
      return
    }
    setError('')
    setSaving(true)

    const payload = { ...form, slug: hotel?.slug || slugify(form.name) }
    const { error: saveError } = isEdit
      ? await adminUpdateHotel(hotel.id, payload)
      : await adminCreateHotel(payload)

    setSaving(false)
    if (saveError) {
      toast.error(saveError.message || 'Could not save hotel.')
      return
    }
    toast.success(isEdit ? 'Hotel updated.' : 'Hotel created.')
    onSaved()
    onClose()
  }

  return (
    <Modal title={isEdit ? 'Edit Hotel' : 'Add Hotel'} onClose={onClose} wide>
      <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Hotel name</label>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">City</label>
          <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="input-field" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Location / area</label>
          <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-field" />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Full address</label>
          <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input-field" />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Description</label>
          <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field resize-none" />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Hotel type</label>
          <select value={form.hotel_type} onChange={(e) => setForm({ ...form, hotel_type: e.target.value })} className="input-field">
            {HOTEL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Image URL</label>
          <input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="input-field" placeholder="https://…" />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Check-in time</label>
          <input type="time" value={form.check_in_time} onChange={(e) => setForm({ ...form, check_in_time: e.target.value })} className="input-field" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Check-out time</label>
          <input type="time" value={form.check_out_time} onChange={(e) => setForm({ ...form, check_out_time: e.target.value })} className="input-field" />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Cancellation policy</label>
          <input value={form.cancellation_policy} onChange={(e) => setForm({ ...form, cancellation_policy: e.target.value })} className="input-field" />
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

        {error && <p className="text-xs text-red-600 sm:col-span-2">{error}</p>}

        <button type="submit" disabled={saving} className="btn-primary sm:col-span-2">
          {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create hotel'}
        </button>
      </form>
    </Modal>
  )
}
