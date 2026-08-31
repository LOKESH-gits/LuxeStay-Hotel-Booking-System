import { useEffect, useMemo, useState } from 'react'
import {
  Building2, BedDouble, CalendarCheck, IndianRupee, Clock3, CheckCircle2, XCircle, TrendingUp,
} from 'lucide-react'
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar,
} from 'recharts'
import PageLoader from '../../components/ui/PageLoader'
import ErrorState from '../../components/ui/ErrorState'
import StatCard from '../../components/admin/StatCard'
import { getDashboardStats, getBookingsOverTime, getPopularHotels } from '../../services/adminService'
import { formatCurrency, formatDate } from '../../utils/format'

export default function Dashboard() {
  const [status, setStatus] = useState('loading')
  const [stats, setStats] = useState(null)
  const [timeline, setTimeline] = useState([])
  const [popular, setPopular] = useState([])

  async function load() {
    setStatus('loading')
    try {
      const [statsData, timelineData, popularData] = await Promise.all([
        getDashboardStats(),
        getBookingsOverTime(30),
        getPopularHotels(5),
      ])
      setStats(statsData)
      setTimeline(timelineData.data)
      setPopular(popularData.data)
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const chartData = useMemo(() => {
    const byDay = {}
    for (const b of timeline) {
      const day = b.created_at.slice(0, 10)
      if (!byDay[day]) byDay[day] = { day, bookings: 0, revenue: 0 }
      byDay[day].bookings += 1
      if (b.status !== 'cancelled') byDay[day].revenue += Number(b.total_price)
    }
    return Object.values(byDay).sort((a, b) => a.day.localeCompare(b.day)).map((d) => ({
      ...d,
      label: formatDate(d.day, { day: 'numeric', month: 'short', year: undefined }),
    }))
  }, [timeline])

  if (status === 'loading') return <PageLoader />
  if (status === 'error') return <ErrorState message="Couldn't load dashboard data." onRetry={load} />

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <StatCard label="Total Hotels" value={stats.totalHotels} icon={Building2} accent="ink" />
        <StatCard label="Total Rooms" value={stats.totalRooms} icon={BedDouble} accent="ink" />
        <StatCard label="Total Bookings" value={stats.totalBookings} icon={CalendarCheck} accent="brass" />
        <StatCard label="Total Revenue" value={formatCurrency(stats.totalRevenue)} icon={IndianRupee} accent="pine" />
        <StatCard label="Confirmed" value={stats.confirmed} icon={CheckCircle2} accent="pine" />
        <StatCard label="Pending" value={stats.pending} icon={Clock3} accent="amber" />
        <StatCard label="Completed" value={stats.completed} icon={TrendingUp} accent="brass" />
        <StatCard label="Cancelled" value={stats.cancelled} icon={XCircle} accent="red" />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <div className="card-surface p-5">
          <h2 className="mb-4 font-display text-base font-semibold text-ink-800 dark:text-ivory-100">
            Bookings — last 30 days
          </h2>
          {chartData.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-400 dark:text-ivory-400/60">No bookings yet in this window.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E9EE" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="bookings" stroke="#B08D57" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card-surface p-5">
          <h2 className="mb-4 font-display text-base font-semibold text-ink-800 dark:text-ivory-100">
            Revenue — last 30 days
          </h2>
          {chartData.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-400 dark:text-ivory-400/60">No revenue yet in this window.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E9EE" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Bar dataKey="revenue" fill="#1F4B43" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card-surface p-5 lg:col-span-2">
          <h2 className="mb-4 font-display text-base font-semibold text-ink-800 dark:text-ivory-100">
            Most popular hotels (by bookings)
          </h2>
          {popular.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-400 dark:text-ivory-400/60">No booking data yet.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {popular.map((h, i) => (
                <div key={h.name + i} className="flex items-center gap-3">
                  <span className="w-5 text-sm font-semibold text-ink-400 dark:text-ivory-400/60">#{i + 1}</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-ink-800 dark:text-ivory-100">{h.name}</p>
                    <p className="text-xs text-ink-400 dark:text-ivory-400/60">{h.city}</p>
                  </div>
                  <div className="h-2 flex-1 max-w-[40%] overflow-hidden rounded-full bg-ink-50 dark:bg-ink-600">
                    <div
                      className="h-full rounded-full bg-brass-400"
                      style={{ width: `${(h.count / popular[0].count) * 100}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-xs font-semibold text-ink-500 dark:text-ivory-300">{h.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
