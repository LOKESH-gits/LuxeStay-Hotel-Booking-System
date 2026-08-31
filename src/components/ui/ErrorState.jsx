import { AlertTriangle, RefreshCw } from 'lucide-react'

export default function ErrorState({ message = 'Something went wrong. Please try again.', onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl2 border border-red-100 bg-red-50/60 px-6 py-12 text-center dark:border-red-900/40 dark:bg-red-900/10">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-300">
        <AlertTriangle size={20} strokeWidth={1.5} />
      </div>
      <p className="max-w-sm text-sm text-ink-600 dark:text-ivory-300">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary mt-1">
          <RefreshCw size={15} /> Try again
        </button>
      )}
    </div>
  )
}
