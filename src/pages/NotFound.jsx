import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <Compass size={40} className="mb-4 text-brass-400" strokeWidth={1.5} />
      <h1 className="font-display text-2xl font-semibold text-ink-800 dark:text-ivory-100">
        This page checked out early
      </h1>
      <p className="mt-2 text-sm text-ink-400 dark:text-ivory-400/60">
        We couldn't find what you were looking for. It may have moved.
      </p>
      <Link to="/" className="btn-primary mt-6">
        Back to home
      </Link>
    </div>
  )
}
