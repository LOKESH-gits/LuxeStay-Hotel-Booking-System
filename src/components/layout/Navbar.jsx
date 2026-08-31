import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, X, Moon, Sun, User, LogOut, LayoutDashboard, ArchiveIcon } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'

const navLinks = [
  { to: '/search', label: 'Search Hotels' },
  { to: '/offers', label: 'Offers' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, profile, isAdmin, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    setOpen(false)
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100/60 bg-ivory-100/90 backdrop-blur dark:border-ink-600 dark:bg-ink-900/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-ink-800 dark:text-ivory-100">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink-800 text-brass-400 dark:bg-brass-400 dark:text-ink-900">
            L
          </span>
          LuxeStay
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-ink-50 text-ink-800 dark:bg-ink-700 dark:text-ivory-100'
                    : 'text-ink-500 hover:bg-ink-50 dark:text-ivory-400/70 dark:hover:bg-ink-700'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <button
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink-500 hover:bg-ink-50 dark:text-ivory-300 dark:hover:bg-ink-700"
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              {isAdmin && (
                <Link to="/admin" className="btn-ghost">
                  <LayoutDashboard size={16} /> Admin
                </Link>
              )}
              <Link to="/my-bookings" className="btn-ghost">
                <ArchiveIcon size={16} /> My Bookings
              </Link>
              <Link to="/profile" className="btn-ghost">
                <User size={16} /> {profile?.full_name?.split(' ')[0] || 'Profile'}
              </Link>
              <button onClick={handleSignOut} className="btn-secondary !px-4 !py-2">
                <LogOut size={15} /> Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="btn-ghost">
                Log in
              </Link>
              <Link to="/register" className="btn-primary !px-5 !py-2.5">
                Sign up
              </Link>
            </div>
          )}
        </div>

        <button
          className="flex h-9 w-9 items-center justify-center rounded-full text-ink-600 md:hidden dark:text-ivory-200"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-ink-900/40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-[82%] max-w-sm animate-fadeUp bg-ivory-100 p-6 shadow-lift dark:bg-ink-800">
            <div className="mb-8 flex items-center justify-between">
              <span className="font-display text-lg font-semibold text-ink-800 dark:text-ivory-100">Menu</span>
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="text-ink-500 dark:text-ivory-300">
                <X size={22} />
              </button>
            </div>

            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 text-base font-medium text-ink-700 hover:bg-ink-50 dark:text-ivory-200 dark:hover:bg-ink-700"
                >
                  {link.label}
                </Link>
              ))}

              {user ? (
                <>
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 text-base font-medium text-ink-700 hover:bg-ink-50 dark:text-ivory-200 dark:hover:bg-ink-700">
                      Admin Dashboard
                    </Link>
                  )}
                  <Link to="/my-bookings" onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 text-base font-medium text-ink-700 hover:bg-ink-50 dark:text-ivory-200 dark:hover:bg-ink-700">
                    My Bookings
                  </Link>
                  <Link to="/profile" onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 text-base font-medium text-ink-700 hover:bg-ink-50 dark:text-ivory-200 dark:hover:bg-ink-700">
                    Profile
                  </Link>
                  <button onClick={handleSignOut} className="mt-2 rounded-xl bg-ink-800 px-4 py-3 text-left text-base font-medium text-ivory-100 dark:bg-brass-400 dark:text-ink-900">
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="rounded-xl px-4 py-3 text-base font-medium text-ink-700 hover:bg-ink-50 dark:text-ivory-200 dark:hover:bg-ink-700">
                    Log in
                  </Link>
                  <Link to="/register" onClick={() => setOpen(false)} className="mt-2 rounded-xl bg-ink-800 px-4 py-3 text-center text-base font-medium text-ivory-100 dark:bg-brass-400 dark:text-ink-900">
                    Sign up
                  </Link>
                </>
              )}

              <button
                onClick={toggleTheme}
                className="mt-4 flex items-center gap-2 rounded-xl px-4 py-3 text-base font-medium text-ink-700 hover:bg-ink-50 dark:text-ivory-200 dark:hover:bg-ink-700"
              >
                {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                {theme === 'dark' ? 'Light mode' : 'Dark mode'}
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
