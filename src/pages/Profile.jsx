import { useState } from 'react'
import { User, Phone, Mail, Calendar, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'
import { formatDate } from '../utils/format'

export default function Profile() {
  const { user, profile, isAdmin, updateProfile } = useAuth()
  const [fullName, setFullName] = useState(profile?.full_name || '')
  const [phone, setPhone] = useState(profile?.phone || '')
  const [saving, setSaving] = useState(false)

  async function handleSave(e) {
    e.preventDefault()
    if (!fullName.trim()) {
      toast.error('Name cannot be empty.')
      return
    }
    setSaving(true)
    const { error } = await updateProfile({ full_name: fullName.trim(), phone: phone.trim() })
    setSaving(false)

    if (error) {
      toast.error(error.message || 'Could not update profile.')
      return
    }
    toast.success('Profile updated.')
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">Your Profile</h1>

      <div className="card-surface mb-6 flex items-center gap-4 p-5">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-ink-800 font-display text-xl font-semibold text-brass-400 dark:bg-brass-400 dark:text-ink-900">
          {(profile?.full_name || user.email)[0].toUpperCase()}
        </div>
        <div>
          <p className="font-display text-lg font-semibold text-ink-800 dark:text-ivory-100">{profile?.full_name}</p>
          <p className="text-xs text-ink-400 dark:text-ivory-400/60">{user.email}</p>
          {isAdmin && (
            <span className="mt-1 inline-block rounded-full bg-brass-50 px-2 py-0.5 text-[11px] font-semibold text-brass-600 dark:bg-brass-700/20 dark:text-brass-300">
              Admin
            </span>
          )}
        </div>
      </div>

      <form onSubmit={handleSave} className="card-surface flex flex-col gap-4 p-5">
        <h2 className="font-display text-base font-semibold text-ink-800 dark:text-ivory-100">Account details</h2>

        <div>
          <label htmlFor="name" className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Full name</label>
          <div className="relative">
            <User size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
            <input id="name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="input-field pl-9" />
          </div>
        </div>

        <div>
          <label htmlFor="phone" className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Phone</label>
          <div className="relative">
            <Phone size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
            <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="input-field pl-9" placeholder="Optional" />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-ink-500 dark:text-ivory-300">Email</label>
          <div className="relative">
            <Mail size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
            <input value={user.email} disabled className="input-field cursor-not-allowed pl-9 opacity-60" />
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-ink-400 dark:text-ivory-400/60">
          <Calendar size={13} /> Member since {formatDate(profile?.created_at)}
        </div>

        <button type="submit" disabled={saving} className="btn-primary mt-2 w-full sm:w-auto">
          <Save size={16} /> {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </div>
  )
}
