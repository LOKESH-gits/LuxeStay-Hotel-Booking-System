export default function PageLoader() {
  return (
    <div className="flex min-h-[60vh] w-full items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="h-9 w-9 animate-spin rounded-full border-2 border-ink-100 border-t-brass-400 dark:border-ink-600 dark:border-t-brass-400" />
        <p className="text-sm text-ink-400 dark:text-ivory-400/60">Loading LuxeStay…</p>
      </div>
    </div>
  )
}
