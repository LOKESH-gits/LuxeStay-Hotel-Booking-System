import { useEffect, useState } from 'react'
import { BadgePercent, Copy } from 'lucide-react'
import toast from 'react-hot-toast'
import PageLoader from '../components/ui/PageLoader'
import ErrorState from '../components/ui/ErrorState'
import EmptyState from '../components/ui/EmptyState'
import { supabase } from '../lib/supabaseClient'
import { formatDate } from '../utils/format'

export default function Offers() {
  const [status, setStatus] = useState('loading')
  const [offers, setOffers] = useState([])

  async function load() {
    setStatus('loading')
    const { data, error } = await supabase
      .from('offers')
      .select('*')
      .eq('is_active', true)
      .gte('expiry_date', new Date().toISOString().slice(0, 10))
      .order('discount_percent', { ascending: false })

    if (error) {
      setStatus('error')
      return
    }
    setOffers(data)
    setStatus(data.length ? 'success' : 'empty')
  }

  useEffect(() => {
    load()
  }, [])

  function copyCode(code) {
    navigator.clipboard.writeText(code)
    toast.success(`${code} copied to clipboard`)
  }

  if (status === 'loading') return <PageLoader />

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-2 font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">Offers</h1>
      <p className="mb-6 text-sm text-ink-400 dark:text-ivory-400/60">
        Apply any of these at checkout — they're validated automatically against your booking total.
      </p>

      {status === 'error' && <ErrorState message="Couldn't load offers right now." onRetry={load} />}
      {status === 'empty' && <EmptyState icon={BadgePercent} title="No active offers right now" description="Check back soon for new deals." />}

      {status === 'success' && (
        <div className="grid gap-4 sm:grid-cols-2">
          {offers.map((offer) => (
            <div key={offer.id} className="card-surface flex flex-col gap-3 p-5">
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brass-50 text-brass-500 dark:bg-brass-700/20 dark:text-brass-300">
                  <BadgePercent size={18} />
                </div>
                <span className="rounded-full bg-pine-50 px-2.5 py-1 text-xs font-semibold text-pine-600 dark:bg-pine-700/30 dark:text-pine-200">
                  {offer.discount_percent}% OFF
                </span>
              </div>
              <button
                onClick={() => copyCode(offer.code)}
                className="flex w-fit items-center gap-2 rounded-lg border border-dashed border-ink-200 px-3 py-1.5 font-mono text-sm font-semibold text-ink-800 hover:bg-ink-50 dark:border-ink-600 dark:text-ivory-100 dark:hover:bg-ink-600"
              >
                {offer.code} <Copy size={13} />
              </button>
              <p className="text-sm text-ink-500 dark:text-ivory-300">{offer.description}</p>
              <p className="text-xs text-ink-400 dark:text-ivory-400/60">
                Min. spend ₹{offer.min_amount} · Valid until {formatDate(offer.expiry_date)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
