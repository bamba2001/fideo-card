import { Logo } from "@/components/Logo";

export default function JoinLoading() {
  return (
    <div className="min-h-screen bg-creme" aria-busy="true">
      <div className="px-4 pb-16 pt-6" style={{ background: "linear-gradient(160deg, #0f5b3a, #10241c)" }}>
        <div className="mx-auto max-w-md">
          <Logo variant="light" />
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.22em] text-or">
            Carte de fidélité
          </p>
          <h1 className="mt-1 text-3xl font-bold leading-tight text-creme">Votre carte de fidélité</h1>
          <p className="mt-2 text-sm text-creme/85">Chargement de la carte…</p>

          <div className="mt-6 rounded-3xl bg-black/20 p-4">
            <div className="skeleton skeleton-light h-4 w-48 max-w-full" />
            <div className="mt-3 flex flex-wrap gap-1.5">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="skeleton skeleton-light h-6 w-6 rounded-full" />
              ))}
            </div>
            <div className="skeleton skeleton-light mt-4 h-3 w-40 max-w-full" />
          </div>
        </div>
      </div>
      <div className="mx-auto -mt-8 max-w-md px-4">
        <div className="rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-black/5">
          <div className="skeleton h-5 w-44 max-w-full" />
          <div className="skeleton mt-2 h-4 w-60 max-w-full" />
          <div className="skeleton mt-5 h-12 w-full rounded-xl" />
          <div className="skeleton mt-3 h-12 w-full rounded-xl" />
          <div className="skeleton mt-4 h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}
