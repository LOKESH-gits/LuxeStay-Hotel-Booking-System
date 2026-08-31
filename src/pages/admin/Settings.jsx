import { useAuth } from '../../contexts/AuthContext'
import { useTheme } from '../../contexts/ThemeContext'
import { Moon, Sun, ShieldCheck } from 'lucide-react'

export default function AdminSettings() {
  const { user, profile } = useAuth()
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="max-w-xl">
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">Settings</h1>

      <div className="card-surface mb-5 flex items-center gap-4 p-5">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brass-50 text-brass-600 dark:bg-brass-700/20 dark:text-brass-300">
          <ShieldCheck size={22} />
        </div>
        <div>
          <p className="font-medium text-ink-800 dark:text-ivory-100">{profile?.full_name}</p>
          <p className="text-xs text-ink-400 dark:text-ivory-400/60">{user.email} · Administrator</p>
        </div>
      </div>

      <div className="card-surface flex items-center justify-between p-5">
        <div>
          <p className="text-sm font-medium text-ink-800 dark:text-ivory-100">Appearance</p>
          <p className="text-xs text-ink-400 dark:text-ivory-400/60">Switch between light and dark mode.</p>
        </div>
        <button onClick={toggleTheme} className="btn-secondary !px-4 !py-2 !text-sm">
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
      </div>

      <div className="mt-6 rounded-xl2 border border-dashed border-ink-200 p-4 text-xs text-ink-400 dark:border-ink-600 dark:text-ivory-400/60">
        LuxeStay — Smart Hotel Booking & Management System. Built by <strong className="text-ink-600 dark:text-ivory-200">LOKESH B</strong>.
        Admin access is enforced server-side via Postgres Row Level Security — see <code>public.is_admin()</code> in <code>supabase-schema.sql</code>.
      </div>
    </div>
  )
}
