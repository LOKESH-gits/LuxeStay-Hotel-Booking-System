import { Link } from 'react-router-dom'
import { isDemoMode } from '../../lib/supabaseClient'
import { resetDemoData } from '../../lib/demo/demoClient'

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-ink-100/60 bg-ivory-200 pb-24 pt-14 dark:border-ink-600 dark:bg-ink-900 md:pb-14">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 font-display text-lg font-semibold text-ink-800 dark:text-ivory-100">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink-800 text-brass-400 dark:bg-brass-400 dark:text-ink-900">
              L
            </span>
            LuxeStay
          </div>
          <p className="mt-3 max-w-xs text-sm text-ink-400 dark:text-ivory-400/60">
            Stay somewhere worth remembering.
          </p>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-ink-800 dark:text-ivory-100">Explore</h4>
          <ul className="space-y-2 text-sm text-ink-400 dark:text-ivory-400/60">
            <li><Link to="/search" className="hover:text-ink-700 dark:hover:text-ivory-200">Search hotels</Link></li>
            <li><Link to="/offers" className="hover:text-ink-700 dark:hover:text-ivory-200">Offers</Link></li>
            <li><Link to="/my-bookings" className="hover:text-ink-700 dark:hover:text-ivory-200">My bookings</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-ink-800 dark:text-ivory-100">Account</h4>
          <ul className="space-y-2 text-sm text-ink-400 dark:text-ivory-400/60">
            <li><Link to="/login" className="hover:text-ink-700 dark:hover:text-ivory-200">Log in</Link></li>
            <li><Link to="/register" className="hover:text-ink-700 dark:hover:text-ivory-200">Create account</Link></li>
            <li><Link to="/profile" className="hover:text-ink-700 dark:hover:text-ivory-200">Profile</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-semibold text-ink-800 dark:text-ivory-100">Company</h4>
          <ul className="space-y-2 text-sm text-ink-400 dark:text-ivory-400/60">
            <li>Pay at hotel, always</li>
            <li>Free cancellation on most stays</li>
            <li>Built across India</li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-ink-100/60 px-4 pt-6 text-xs text-ink-300 dark:border-ink-600 dark:text-ivory-400/40 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} LuxeStay. All rights reserved.</span>
          {isDemoMode && (
            <span>
              Demo mode · data is saved in this browser ·{' '}
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Reset all demo data (bookings, accounts, edits) to the original seed?')) {
                    resetDemoData()
                    window.location.reload()
                  }
                }}
                className="font-medium text-brass-500 hover:underline"
              >
                Reset demo data
              </button>
            </span>
          )}
          <span>Designed & built by LOKESH B</span>
        </div>
      </div>
    </footer>
  )
}
