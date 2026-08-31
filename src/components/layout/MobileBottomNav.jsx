import { NavLink } from 'react-router-dom'
import { Home, Search, Archive, User } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

const tabs = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/my-bookings', label: 'Bookings', icon: Archive },
  { to: '/profile', label: 'Profile', icon: User },
]

export default function MobileBottomNav() {
  const { user } = useAuth()

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 flex items-stretch justify-around border-t border-ink-100/60 bg-ivory-100/95 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-ink-600 dark:bg-ink-900/95 md:hidden"
      aria-label="Primary"
    >
      {tabs.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={user || to === '/' || to === '/search' ? to : '/login'}
          end={end}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center justify-center gap-0.5 py-2.5 text-[11px] font-medium transition ${
              isActive
                ? 'text-brass-500 dark:text-brass-300'
                : 'text-ink-400 dark:text-ivory-400/50'
            }`
          }
        >
          <Icon size={20} strokeWidth={1.75} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
