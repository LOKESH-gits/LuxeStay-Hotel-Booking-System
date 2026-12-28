import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, LogIn } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { isDemoMode } from '../lib/supabaseClient'
import { DEMO_ACCOUNTS } from '../lib/demo/accounts'
import { ShieldCheck, User, Crown, Sparkles } from 'lucide-react'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || '/'

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  function validate() {
    const next = {}
    if (!form.email.trim()) next.email = 'Email is required.'
    if (!form.password) next.password = 'Password is required.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function loginAs(acct) {
    setSubmitting(true)
    const { error } = await signIn({ email: acct.email, password: acct.password })
    setSubmitting(false)
    if (error) {
      toast.error(error.message || 'Demo login failed.')
      return
    }
    toast.success(`Signed in as ${acct.name} (${acct.role})`)
    navigate(location.state?.from || acct.redirect, { replace: true })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    const { error } = await signIn({ email: form.email.trim(), password: form.password })
    setSubmitting(false)

    if (error) {
      toast.error(error.message || 'Could not log in. Check your credentials.')
      return
    }
    toast.success('Welcome back!')
    navigate(redirectTo, { replace: true })
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-ink-800 font-display text-lg font-semibold text-brass-400 dark:bg-brass-400 dark:text-ink-900">
          L
        </div>
        <h1 className="font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">Welcome back</h1>
        <p className="mt-1 text-sm text-ink-400 dark:text-ivory-400/60">Log in to manage your bookings.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="card-surface flex flex-col gap-4 p-6">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">
            Email
          </label>
          <div className="relative">
            <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="input-field pl-10"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
          </div>
          {errors.email && <p id="email-error" className="mt-1 text-xs text-red-600">{errors.email}</p>}
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">
            Password
          </label>
          <div className="relative">
            <Lock size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="input-field pl-10 pr-10"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? 'password-error' : undefined}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-300"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && <p id="password-error" className="mt-1 text-xs text-red-600">{errors.password}</p>}
        </div>

        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-xs font-medium text-brass-500 hover:underline">
            Forgot password?
          </Link>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary mt-1 w-full">
          <LogIn size={16} /> {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      {isDemoMode && (
        <section aria-label="Demo accounts" className="card-surface mt-6 p-5" data-testid="demo-accounts">
          <h2 className="flex items-center gap-2 font-display text-base font-semibold text-ink-800 dark:text-ivory-100">
            <Sparkles size={15} className="text-brass-500" /> Try a demo account
          </h2>
          <p className="mt-1 text-xs text-ink-400 dark:text-ivory-400/60">One click to sign in. Pick a role to explore LuxeStay.</p>
          <div className="mt-4 grid gap-2.5">
            {DEMO_ACCOUNTS.map((a) => {
              const Icon = a.key === 'admin' ? ShieldCheck : a.key === 'vip' ? Crown : User
              return (
                <button
                  key={a.key}
                  type="button"
                  disabled={submitting}
                  onClick={() => loginAs(a)}
                  data-testid={`demo-login-${a.key}`}
                  className="group flex items-center gap-3 rounded-xl border border-ink-100 p-3 text-left transition hover:border-brass-400 hover:bg-brass-50/40 disabled:opacity-50 dark:border-ink-600 dark:hover:bg-brass-700/10"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink-800 text-brass-300 dark:bg-brass-400 dark:text-ink-900">
                    <Icon size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-ink-800 dark:text-ivory-100">{a.name} · {a.role}</span>
                    <span className="block truncate text-[11px] text-ink-400 dark:text-ivory-400/60">{a.tagline}</span>
                  </span>
                </button>
              )
            })}
          </div>
          <details className="mt-3 text-[11px] text-ink-400 dark:text-ivory-400/60">
            <summary className="cursor-pointer font-medium text-ink-500 dark:text-ivory-300">Show credentials</summary>
            <ul className="mt-2 space-y-1 font-mono">
              {DEMO_ACCOUNTS.map((a) => (
                <li key={a.key}>{a.email} / {a.password}</li>
              ))}
            </ul>
          </details>
        </section>
      )}

      <p className="mt-6 text-center text-sm text-ink-400 dark:text-ivory-400/60">
        New to LuxeStay?{' '}
        <Link to="/register" className="font-semibold text-brass-500 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  )
}
