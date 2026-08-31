import { useEffect, useState } from 'react'
import PageLoader from '../../components/ui/PageLoader'
import ErrorState from '../../components/ui/ErrorState'
import EmptyState from '../../components/ui/EmptyState'
import { adminListUsers } from '../../services/adminService'
import { formatDate } from '../../utils/format'

export default function AdminUsers() {
  const [status, setStatus] = useState('loading')
  const [users, setUsers] = useState([])

  async function load() {
    setStatus('loading')
    const { data, error } = await adminListUsers()
    if (error) {
      setStatus('error')
      return
    }
    setUsers(data)
    setStatus('success')
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div>
      <h1 className="mb-2 font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">Users</h1>
      <p className="mb-6 text-sm text-ink-400 dark:text-ivory-400/60">
        Registered guests. Passwords and auth tokens are never exposed here or anywhere in the app.
      </p>

      {status === 'loading' && <PageLoader />}
      {status === 'error' && <ErrorState message="Couldn't load users." onRetry={load} />}
      {status === 'success' && users.length === 0 && <EmptyState title="No registered users yet" />}

      {status === 'success' && users.length > 0 && (
        <div className="card-surface overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="border-b border-ink-100 text-left text-xs text-ink-400 dark:border-ink-600 dark:text-ivory-400/60">
                <th className="p-4 font-medium">Name</th>
                <th className="p-4 font-medium">Email</th>
                <th className="p-4 font-medium">Registered</th>
                <th className="p-4 font-medium">Bookings</th>
                <th className="p-4 font-medium">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-ink-100/60 last:border-0 dark:border-ink-600">
                  <td className="p-4 font-medium text-ink-800 dark:text-ivory-100">{u.full_name}</td>
                  <td className="p-4 text-ink-500 dark:text-ivory-300">{u.email}</td>
                  <td className="p-4 text-ink-500 dark:text-ivory-300">{formatDate(u.created_at)}</td>
                  <td className="p-4 text-ink-500 dark:text-ivory-300">{u.bookingCount}</td>
                  <td className="p-4">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${u.is_admin ? 'bg-brass-50 text-brass-600 dark:bg-brass-700/20 dark:text-brass-300' : 'bg-ink-100 text-ink-500 dark:bg-ink-600 dark:text-ivory-300'}`}>
                      {u.is_admin ? 'Admin' : 'Guest'}
                    </span>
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
