export default function AppLoading() {
  return (
    <div className="flex flex-col gap-7" aria-busy="true">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="skeleton h-8 w-56 max-w-full" />
          <div className="skeleton mt-2 h-4 w-44" />
        </div>
        <div className="skeleton h-11 w-40 rounded-full" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
            <div className="flex items-center justify-between">
              <div className="skeleton h-3 w-24" />
              <div className="skeleton h-8 w-8 rounded-lg" />
            </div>
            <div className="skeleton mt-3 h-7 w-20" />
            <div className="skeleton mt-2 h-3 w-28" />
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="rounded-2xl bg-white p-5 ring-1 ring-black/5 lg:col-span-3">
          <div className="skeleton h-5 w-48" />
          <div className="mt-5 flex h-36 items-end gap-2">
            {[45, 70, 55, 90, 60, 35, 75].map((h, i) => (
              <div key={i} className="skeleton flex-1 rounded-t-lg" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
        <div className="rounded-2xl bg-white p-5 ring-1 ring-black/5 lg:col-span-2">
          <div className="skeleton h-5 w-40" />
          <div className="skeleton mt-4 h-20 w-full" />
          <div className="skeleton mt-3 h-8 w-36 rounded-full" />
        </div>
      </div>
      <p className="sr-only">Chargement du tableau de bord…</p>
    </div>
  );
}
