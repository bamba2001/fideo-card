export default function MesCartesLoading() {
  return (
    <div className="min-h-screen bg-creme" aria-busy="true">
      <div className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
        <div className="flex items-center justify-between">
          <div className="skeleton h-9 w-36" />
          <div className="skeleton h-9 w-24 rounded-full" />
        </div>
        <div className="skeleton mt-8 h-8 w-56 max-w-full" />
        <div className="skeleton mt-2 h-4 w-72 max-w-full" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="rounded-3xl bg-white p-5 ring-1 ring-black/5">
              <div className="skeleton h-32 w-full rounded-2xl" />
              <div className="skeleton mt-4 h-4 w-32" />
              <div className="skeleton mt-3 h-2 w-full rounded-full" />
              <div className="mt-4 flex gap-2">
                <div className="skeleton h-9 flex-1 rounded-full" />
                <div className="skeleton h-9 flex-1 rounded-full" />
              </div>
            </div>
          ))}
        </div>
        <p className="sr-only">Chargement de vos cartes…</p>
      </div>
    </div>
  );
}
