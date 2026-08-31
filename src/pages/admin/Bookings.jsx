import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import toast from 'react-hot-toast'
import PageLoader from '../../components/ui/PageLoader'
import ErrorState from '../../components/ui/ErrorState'
import EmptyState from '../../components/ui/EmptyState'
import { adminListBookings, adminUpdateBookingStatus } from '../../services/adminService'
import { formatCurrency, formatDate, STATUS_STYLES } from '../../utils/format'

const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled']

export default function AdminBookings() {
  const [status, setStatus] = useState('loading')
  const [bookings, setBookings] = useState([])
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [sort, setSort] = useState('newest')

  async function load() {
    setStatus('loading')
    const { data, error } = await adminListBookings()
    if (error) {
      setStatus('error')
      return
    }
    setBookings(data)
    setStatus('success')
  }

  useEffect(() => {
    load()
  }, [])

  async function handleStatusChange(booking, newStatus) {
    const { error } = await adminUpdateBookingStatus(booking.id, newStatus)
    if (error) {
      toast.error(error.message || 'Could not update booking status.')
      return
    }
    toast.success(`Marked as ${newStatus}.`)
    load()
  }

  const filtered = useMemo(() => {
    let list = bookings.filter((b) => {
      const matchesQuery =
        !query ||
        b.booking_reference.toLowerCase().includes(query.toLowerCase()) ||
        b.guest_name.toLowerCase().includes(query.toLowerCase()) ||
        b.hotels?.name?.toLowerCase().includes(query.toLowerCase())
      const matchesStatus = !statusFilter || b.status === statusFilter
      return matchesQuery && matchesStatus
    })
    list = [...list].sort((a, b) =>
      sort === 'newest'
        ? new Date(b.created_at) - new Date(a.created_at)
        : new Date(a.created_at) - new Date(b.created_at)
    )
    return list
  }, [bookings, query, statusFilter, sort])

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">Bookings</h1>

      <div className="mb-5 flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by reference, guest, or hotel…"
            className="input-field pl-9"
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-auto">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="input-field w-auto">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
      </div>

      {status === 'loading' && <PageLoader />}
      {status === 'error' && <ErrorState message="Couldn't load bookings." onRetry={load} />}
      {status === 'success' && filtered.length === 0 && <EmptyState title="No bookings found" description="Try a different search or filter." />}

      {status === 'success' && filtered.length > 0 && (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-left text-xs text-ink-400 dark:border-ink-600 dark:text-ivory-400/60">
                <th className="p-4 font-medium">Reference</th>
                <th className="p-4 font-medium">Guest</th>
                <th className="p-4 font-medium">Hotel / Room</th>
                <th className="p-4 font-medium">Dates</th>
                <th className="p-4 font-medium">Total</th>
                <th className="p-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b.id} className="border-b border-ink-100/60 last:border-0 dark:border-ink-600">
                  <td className="p-4 font-mono text-xs text-ink-600 dark:text-ivory-200">{b.booking_reference}</td>
                  <td className="p-4">
                    <p className="font-medium text-ink-800 dark:text-ivory-100">{b.guest_name}</p>
                    <p className="text-xs text-ink-400 dark:text-ivory-400/60">{b.profiles?.email}</p>
                  </td>
                  <td className="p-4 text-ink-500 dark:text-ivory-300">
                    {b.hotels?.name}<br /><span className="text-xs">{b.rooms?.room_type} · #{b.rooms?.room_number}</span>
                  </td>
                  <td className="p-4 text-xs text-ink-500 dark:text-ivory-300">
                    {formatDate(b.check_in)} → {formatDate(b.check_out)}
                  </td>
                  <td className="p-4 font-medium text-ink-800 dark:text-ivory-100">{formatCurrency(b.total_price)}</td>
                  <td className="p-4">
                    <select
                      value={b.status}
                      onChange={(e) => handleStatusChange(b, e.target.value)}
                      className={`rounded-full border-0 px-2.5 py-1 text-[11px] font-semibold capitalize ${STATUS_STYLES[b.status]}`}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
