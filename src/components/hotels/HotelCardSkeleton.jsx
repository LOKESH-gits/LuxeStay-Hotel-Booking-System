export default function HotelCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl2 border border-ink-100/60 bg-ivory-100 shadow-card dark:border-ink-600 dark:bg-ink-700">
      <div className="skeleton aspect-[4/3] w-full" />
      <div className="flex flex-col gap-3 p-4">
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
        <div className="skeleton h-3 w-2/3 rounded" />
        <div className="mt-2 skeleton h-8 w-full rounded-full" />
      </div>
    </div>
  )
}
