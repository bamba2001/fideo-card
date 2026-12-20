export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-creme">
      <header className="border-b border-anthracite/8 bg-white/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="skeleton h-9 w-36" />
          <div className="skeleton h-8 w-24 rounded-full" />
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <div className="skeleton h-3 w-24" />
        <div className="skeleton mt-3 h-8 w-72 max-w-full" />
        <div className="skeleton mt-3 h-4 w-96 max-w-full" />

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl bg-white p-5 ring-1 ring-black/5">
              <div className="flex items-start justify-between">
                <div className="skeleton h-3 w-24" />
                <div className="skeleton h-10 w-10 rounded-xl" />
              </div>
              <div className="skeleton mt-4 h-7 w-24" />
              <div className="skeleton mt-3 h-3 w-32" />
            </div>
          ))}
        </div>

        <div className="skeleton mt-8 h-14 w-full rounded-2xl sm:w-96" />

        <div className="mt-4 rounded-3xl bg-white p-5 ring-1 ring-black/5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="skeleton h-11 w-full rounded-xl sm:max-w-xs" />
            <div className="flex gap-2">
              <div className="skeleton h-9 w-16 rounded-full" />
              <div className="skeleton h-9 w-16 rounded-full" />
              <div className="skeleton h-9 w-24 rounded-full" />
            </div>
          </div>
          <div className="mt-6 space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="skeleton h-10 w-10 shrink-0 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-44 max-w-full" />
                  <div className="skeleton h-3 w-64 max-w-full" />
                </div>
                <div className="skeleton hidden h-8 w-24 rounded-full sm:block" />
              </div>
            ))}
          </div>
        </div>
        <p className="sr-only">Chargement de l’administration…</p>
      </main>
    </div>
  );
}
