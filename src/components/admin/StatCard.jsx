export default function StatCard({ label, value, icon: Icon, accent = 'ink' }) {
  const accents = {
    ink: 'bg-ink-50 text-ink-600 dark:bg-ink-700 dark:text-ivory-200',
    brass: 'bg-brass-50 text-brass-600 dark:bg-brass-700/20 dark:text-brass-300',
    pine: 'bg-pine-50 text-pine-600 dark:bg-pine-700/30 dark:text-pine-200',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300',
    red: 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-300',
  }

  return (
    <div className="card-surface flex items-center gap-3 p-4">
      {Icon && (
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${accents[accent]}`}>
          <Icon size={18} />
        </div>
      )}
      <div>
        <p className="text-[11px] text-ink-400 dark:text-ivory-400/60">{label}</p>
        <p className="font-display text-lg font-semibold text-ink-800 dark:text-ivory-100">{value}</p>
      </div>
    </div>
  )
}
