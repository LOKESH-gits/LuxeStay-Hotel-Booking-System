import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import PageLoader from '../../components/ui/PageLoader'
import ErrorState from '../../components/ui/ErrorState'
import EmptyState from '../../components/ui/EmptyState'
import Modal from '../../components/ui/Modal'
import { adminListOffers, adminCreateOffer, adminUpdateOffer, adminDeleteOffer } from '../../services/adminService'
import { formatDate, todayISO } from '../../utils/format'

function OfferFormModal({ offer, onClose, onSaved }) {
  const isEdit = !!offer
  const [form, setForm] = useState({
    code: offer?.code || '',
    description: offer?.description || '',
    discount_percent: offer?.discount_percent || 10,
    min_amount: offer?.min_amount || 0,
    expiry_date: offer?.expiry_date || todayISO(),
    is_active: offer?.is_active ?? true,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.code.trim()) {
      setError('Coupon code is required.')
      return
    }
    setError('')
    setSaving(true)
    const payload = {
      ...form,
      code: form.code.toUpperCase().trim(),
      discount_percent: Number(form.discount_percent),
      min_amount: Number(form.min_amount),
    }
    const { error: saveError } = isEdit
      ? await adminUpdateOffer(offer.id, payload)
      : await adminCreateOffer(payload)
    setSaving(false)
    if (saveError) {
      toast.error(saveError.message || 'Could not save offer.')
      return
    }
    toast.success(isEdit ? 'Offer updated.' : 'Offer created.')
    onSaved()
    onClose()
  }

  return (
    <Modal title={isEdit ? 'Edit Offer' : 'Add Offer'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Coupon code</label>
          <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="input-field font-mono uppercase" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Description</label>
          <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Discount %</label>
            <input type="number" min={1} max={100} value={form.discount_percent} onChange={(e) => setForm({ ...form, discount_percent: e.target.value })} className="input-field" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Min. amount (₹)</label>
            <input type="number" min={0} value={form.min_amount} onChange={(e) => setForm({ ...form, min_amount: e.target.value })} className="input-field" />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Expiry date</label>
          <input type="date" value={form.expiry_date} onChange={(e) => setForm({ ...form, expiry_date: e.target.value })} className="input-field" />
        </div>
        <label className="flex items-center gap-2 text-sm text-ink-600 dark:text-ivory-300">
          <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="h-4 w-4 rounded" />
          Active
        </label>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create offer'}
        </button>
      </form>
    </Modal>
  )
}

export default function AdminOffers() {
  const [status, setStatus] = useState('loading')
  const [offers, setOffers] = useState([])
  const [modalOffer, setModalOffer] = useState(null)
  const [showModal, setShowModal] = useState(false)

  async function load() {
    setStatus('loading')
    const { data, error } = await adminListOffers()
    if (error) {
      setStatus('error')
      return
    }
    setOffers(data)
    setStatus('success')
  }

  useEffect(() => {
    load()
  }, [])

  async function handleDelete(offer) {
    if (!window.confirm(`Delete coupon "${offer.code}"?`)) return
    const { error } = await adminDeleteOffer(offer.id)
    if (error) {
      toast.error(error.message || 'Could not delete offer.')
      return
    }
    toast.success('Offer deleted.')
    load()
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">Offers</h1>
        <button onClick={() => { setModalOffer(null); setShowModal(true) }} className="btn-primary !px-4 !py-2 !text-sm">
          <Plus size={16} /> Add Offer
        </button>
      </div>

      {status === 'loading' && <PageLoader />}
      {status === 'error' && <ErrorState message="Couldn't load offers." onRetry={load} />}
      {status === 'success' && offers.length === 0 && <EmptyState title="No offers yet" />}

      {status === 'success' && offers.length > 0 && (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-left text-xs text-ink-400 dark:border-ink-600 dark:text-ivory-400/60">
                <th className="p-4 font-medium">Code</th>
                <th className="p-4 font-medium">Discount</th>
                <th className="p-4 font-medium">Min. amount</th>
                <th className="p-4 font-medium">Expiry</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {offers.map((o) => (
                <tr key={o.id} className="border-b border-ink-100/60 last:border-0 dark:border-ink-600">
                  <td className="p-4 font-mono text-xs font-semibold text-ink-800 dark:text-ivory-100">{o.code}</td>
                  <td className="p-4 text-ink-500 dark:text-ivory-300">{o.discount_percent}%</td>
                  <td className="p-4 text-ink-500 dark:text-ivory-300">₹{o.min_amount}</td>
                  <td className="p-4 text-ink-500 dark:text-ivory-300">{formatDate(o.expiry_date)}</td>
                  <td className="p-4">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${o.is_active ? 'bg-pine-50 text-pine-600 dark:bg-pine-700/30 dark:text-pine-200' : 'bg-ink-100 text-ink-500 dark:bg-ink-600 dark:text-ivory-300'}`}>
                      {o.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => { setModalOffer(o); setShowModal(true) }} aria-label="Edit offer" className="rounded-lg p-2 text-ink-500 hover:bg-ink-50 dark:text-ivory-300 dark:hover:bg-ink-600">
                        <Pencil size={15} />
                      </button>
                      <button onClick={() => handleDelete(o)} aria-label="Delete offer" className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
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

      {showModal && <OfferFormModal offer={modalOffer} onClose={() => setShowModal(false)} onSaved={load} />}
    </div>
  )
}
