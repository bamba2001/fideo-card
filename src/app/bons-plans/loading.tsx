export default function BonsPlansLoading() {
  return (
    <div className="min-h-screen bg-creme" aria-busy="true">
      <header className="border-b border-anthracite/5 bg-white/80">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <div className="skeleton h-9 w-36" />
          <div className="flex gap-3">
            <div className="skeleton h-8 w-20" />
            <div className="skeleton h-8 w-24 rounded-full" />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-10">
        <div className="skeleton h-9 w-80 max-w-full" />
        <div className="skeleton mt-3 h-4 w-full" />
        <div className="skeleton mt-2 h-4 w-2/3" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="skeleton h-5 w-40 max-w-full" />
                  <div className="skeleton mt-2 h-4 w-32" />
                </div>
                <div className="skeleton h-9 w-9 rounded-xl" />
              </div>
              <div className="skeleton mt-4 h-7 w-48 max-w-full rounded-full" />
              <div className="skeleton mt-4 h-3 w-36" />
            </div>
          ))}
        </div>
        <p className="sr-only">Chargement des bons plans…</p>
      </main>
    </div>
  );
}
