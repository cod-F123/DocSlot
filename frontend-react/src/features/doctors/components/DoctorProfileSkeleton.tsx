export function DoctorProfileSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid animate-pulse gap-6 motion-reduce:animate-none lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
    >
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-5">
              <div className="h-24 w-24 shrink-0 rounded-full bg-slate-100" />
              <div className="space-y-3 pt-1">
                <div className="h-7 w-56 rounded bg-slate-100" />
                <div className="flex gap-2">
                  <div className="h-6 w-28 rounded-full bg-slate-100" />
                  <div className="h-6 w-24 rounded-full bg-slate-100" />
                </div>
                <div className="h-4 w-36 rounded bg-slate-100" />
              </div>
            </div>
            <div className="h-20 w-full rounded-xl bg-slate-100 sm:w-44" />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
          <div className="h-6 w-48 rounded bg-slate-100" />
          <div className="mt-5 space-y-2.5">
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-11/12 rounded bg-slate-100" />
            <div className="h-4 w-4/5 rounded bg-slate-100" />
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className={
                  index === 2
                    ? 'h-24 rounded-xl bg-slate-100 sm:col-span-2'
                    : 'h-24 rounded-xl bg-slate-100'
                }
              />
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="h-6 w-40 rounded bg-slate-100" />
        <div className="mt-5 grid grid-cols-7 gap-2">
          {Array.from({ length: 14 }).map((_, index) => (
            <div key={index} className="h-20 rounded-2xl bg-slate-100" />
          ))}
        </div>
        <div className="mt-6 space-y-4">
          <div className="h-4 w-20 rounded bg-slate-100" />
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-10 rounded-xl bg-slate-100" />
            ))}
          </div>
        </div>
        <div className="mt-6 h-28 rounded-2xl bg-slate-100" />
        <div className="mt-4 h-12 rounded-xl bg-slate-100" />
      </div>
    </div>
  )
}

export function DoctorScheduleSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="animate-pulse motion-reduce:animate-none"
    >
      <div className="h-6 w-40 rounded bg-slate-100" />
      <div className="mt-5 grid grid-cols-7 gap-2">
        {Array.from({ length: 14 }).map((_, index) => (
          <div key={index} className="h-20 rounded-2xl bg-slate-100" />
        ))}
      </div>
      <div className="mt-6 space-y-4">
        <div className="h-4 w-20 rounded bg-slate-100" />
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-10 rounded-xl bg-slate-100" />
          ))}
        </div>
      </div>
    </div>
  )
}
