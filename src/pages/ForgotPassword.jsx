import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, CheckCircle2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'

export default function ForgotPassword() {
  const { sendPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email.trim()) {
      setError('Enter the email you registered with.')
      return
    }
    setError('')
    setSubmitting(true)
    const { error: resetError } = await sendPasswordReset(email.trim())
    setSubmitting(false)

    if (resetError) {
      toast.error(resetError.message || 'Could not send reset email.')
      return
    }
    setSent(true)
  }

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-ink-800 font-display text-lg font-semibold text-brass-400 dark:bg-brass-400 dark:text-ink-900">
          L
        </div>
        <h1 className="font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">Reset your password</h1>
        <p className="mt-1 text-sm text-ink-400 dark:text-ivory-400/60">
          We'll email you a secure link to set a new one.
        </p>
      </div>

      {sent ? (
        <div className="card-surface flex flex-col items-center gap-3 p-6 text-center">
          <CheckCircle2 className="text-pine-500" size={28} />
          <p className="text-sm text-ink-600 dark:text-ivory-300">
            If an account exists for <strong>{email}</strong>, a reset link is on its way.
          </p>
          <Link to="/login" className="btn-secondary mt-2">Back to log in</Link>
        </div>
      ) : (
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field pl-10"
                aria-invalid={!!error}
                aria-describedby={error ? 'email-error' : undefined}
              />
            </div>
            {error && <p id="email-error" className="mt-1 text-xs text-red-600">{error}</p>}
          </div>

          <button type="submit" disabled={submitting} className="btn-primary mt-1 w-full">
            {submitting ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-ink-400 dark:text-ivory-400/60">
        Remembered it?{' '}
        <Link to="/login" className="font-semibold text-brass-500 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  )
}
