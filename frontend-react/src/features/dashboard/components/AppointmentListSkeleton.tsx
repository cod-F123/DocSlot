interface AppointmentListSkeletonProps {
  count?: number
  label?: string
}

export function AppointmentListSkeleton({
  count = 3,
  label,
}: AppointmentListSkeletonProps) {
  return (
    <div>
      {label && (
        <span role="status" aria-live="polite" className="sr-only">
          {label}
        </span>
      )}
      <ul aria-hidden="true" className="space-y-4">
        {Array.from({ length: count }).map((_, index) => (
          <li
            key={index}
            className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5 shadow-sm motion-reduce:animate-none sm:p-6"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-full bg-slate-100" />
                <div className="space-y-2">
                  <div className="h-4 w-40 rounded bg-slate-100" />
                  <div className="h-3 w-24 rounded bg-slate-100" />
                </div>
              </div>
              <div className="h-6 w-24 rounded-full bg-slate-100" />
            </div>
            <div className="mt-5 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
              <div className="h-10 rounded-lg bg-slate-100" />
              <div className="h-10 rounded-lg bg-slate-100" />
              <div className="h-10 rounded-lg bg-slate-100" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
