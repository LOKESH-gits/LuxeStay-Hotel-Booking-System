import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, UserPlus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'

export default function Register() {
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  function validate() {
    const next = {}
    if (!form.fullName.trim()) next.fullName = 'Full name is required.'
    if (!form.email.trim()) next.email = 'Email is required.'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.'
    if (!form.password) next.password = 'Password is required.'
    else if (form.password.length < 6) next.password = 'Password must be at least 6 characters.'
    if (form.confirmPassword !== form.password) next.confirmPassword = 'Passwords do not match.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    const { error } = await signUp({
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      password: form.password,
    })
    setSubmitting(false)

    if (error) {
      toast.error(error.message || 'Could not create your account.')
      return
    }
    toast.success('Account created! You can now log in.')
    navigate('/login')
  }

  const fields = [
    { id: 'fullName', label: 'Full name', type: 'text', icon: User, autoComplete: 'name' },
    { id: 'email', label: 'Email', type: 'email', icon: Mail, autoComplete: 'email' },
    { id: 'password', label: 'Password', type: 'password', icon: Lock, autoComplete: 'new-password' },
    { id: 'confirmPassword', label: 'Confirm password', type: 'password', icon: Lock, autoComplete: 'new-password' },
  ]

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-md flex-col justify-center px-4 py-16 sm:px-6">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-ink-800 font-display text-lg font-semibold text-brass-400 dark:bg-brass-400 dark:text-ink-900">
          L
        </div>
        <h1 className="font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">Create your account</h1>
        <p className="mt-1 text-sm text-ink-400 dark:text-ivory-400/60">Book stays across India in a couple of taps.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="card-surface flex flex-col gap-4 p-6">
        {fields.map(({ id, label, type, icon: Icon, autoComplete }) => (
          <div key={id}>
            <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">
              {label}
            </label>
            <div className="relative">
              <Icon size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
              <input
                id={id}
                type={type}
                autoComplete={autoComplete}
                value={form[id]}
                onChange={(e) => setForm({ ...form, [id]: e.target.value })}
                className="input-field pl-10"
                aria-invalid={!!errors[id]}
                aria-describedby={errors[id] ? `${id}-error` : undefined}
              />
            </div>
            {errors[id] && <p id={`${id}-error`} className="mt-1 text-xs text-red-600">{errors[id]}</p>}
          </div>
        ))}

        <button type="submit" disabled={submitting} className="btn-primary mt-1 w-full">
          <UserPlus size={16} /> {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-400 dark:text-ivory-400/60">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brass-500 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  )
}
