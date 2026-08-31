export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl2 border border-dashed border-ink-100 px-6 py-16 text-center dark:border-ink-600">
      {Icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ink-50 text-ink-400 dark:bg-ink-700 dark:text-ivory-400">
          <Icon size={22} strokeWidth={1.5} />
        </div>
      )}
      <h3 className="font-display text-lg text-ink-800 dark:text-ivory-100">{title}</h3>
      {description && (
        <p className="max-w-sm text-sm text-ink-400 dark:text-ivory-400/70">{description}</p>
      )}
      {action}
    </div>
  )
}
