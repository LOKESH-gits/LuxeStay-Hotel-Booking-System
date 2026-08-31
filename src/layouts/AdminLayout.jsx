import { useState } from 'react'
import { NavLink, Outlet, Link } from 'react-router-dom'
import {
  LayoutDashboard, Building2, BedDouble, CalendarCheck, Users, BadgePercent, Star, Settings, Menu, X, ArrowLeft,
} from 'lucide-react'

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/hotels', label: 'Hotels', icon: Building2 },
  { to: '/admin/rooms', label: 'Rooms', icon: BedDouble },
  { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/offers', label: 'Offers', icon: BadgePercent },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
]

function SidebarLinks({ onNavigate }) {
  return (
    <nav className="flex flex-col gap-1">
      {links.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              isActive
                ? 'bg-ink-800 text-ivory-100 dark:bg-brass-400 dark:text-ink-900'
                : 'text-ink-500 hover:bg-ink-50 dark:text-ivory-300 dark:hover:bg-ink-700'
            }`
          }
        >
          <Icon size={17} /> {label}
        </NavLink>
      ))}
    </nav>
  )
}

export default function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-ivory-300 dark:bg-ink-900">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-ink-100/60 bg-ivory-100 p-5 dark:border-ink-600 dark:bg-ink-800 lg:flex">
        <Link to="/" className="mb-6 flex items-center gap-2 font-display text-lg font-semibold text-ink-800 dark:text-ivory-100">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-800 text-brass-400 dark:bg-brass-400 dark:text-ink-900">L</span>
          LuxeStay Admin
        </Link>
        <SidebarLinks />
        <div className="mt-auto pt-6 text-xs text-ink-300 dark:text-ivory-400/40">
          <Link to="/" className="mb-3 flex items-center gap-1.5 hover:text-ink-500 dark:hover:text-ivory-300">
            <ArrowLeft size={13} /> Back to site
          </Link>
          Admin panel · LOKESH B
        </div>
      </aside>

      {/* Mobile header + drawer */}
      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink-100/60 bg-ivory-100/90 px-4 py-3 backdrop-blur dark:border-ink-600 dark:bg-ink-800/90 lg:hidden">
          <span className="font-display text-base font-semibold text-ink-800 dark:text-ivory-100">LuxeStay Admin</span>
          <button onClick={() => setMobileOpen(true)} aria-label="Open admin menu" className="text-ink-600 dark:text-ivory-200">
            <Menu size={22} />
          </button>
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-ink-900/40" onClick={() => setMobileOpen(false)} />
            <div className="absolute left-0 top-0 h-full w-72 bg-ivory-100 p-5 shadow-lift dark:bg-ink-800">
              <div className="mb-6 flex items-center justify-between">
                <span className="font-display text-base font-semibold text-ink-800 dark:text-ivory-100">Menu</span>
                <button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="text-ink-500 dark:text-ivory-300">
                  <X size={20} />
                </button>
              </div>
              <SidebarLinks onNavigate={() => setMobileOpen(false)} />
              <Link to="/" onClick={() => setMobileOpen(false)} className="mt-6 flex items-center gap-1.5 text-xs text-ink-400 dark:text-ivory-400/60">
                <ArrowLeft size={13} /> Back to site
              </Link>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
