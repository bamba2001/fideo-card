import { IconWhatsApp } from "./icons";

function Stamp({ filled }: { filled: boolean }) {
  return (
    <span
      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition ${
        filled
          ? "border-or bg-or text-vert-fonce shadow-sm"
          : "border-dashed border-white/40 bg-white/5"
      }`}
    >
      {filled ? (
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m5 12.5 4.5 4.5L19 7" />
        </svg>
      ) : (
        <span className="text-[11px] font-semibold text-white/50">+1</span>
      )}
    </span>
  );
}

/** Aperçu de la carte client dans un téléphone, avec messages WhatsApp. */
export function PhoneMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[420px]">
      {/* halo */}
      <div className="absolute -inset-10 -z-10 rounded-full bg-or/30 blur-3xl" />
      <div className="absolute -right-6 -top-6 -z-10 h-40 w-40 rounded-full bg-vert-clair/40 blur-3xl" />

      {/* anneau décoratif */}
      <div className="absolute -inset-5 -z-10 hidden rounded-[3.2rem] border border-vert/15 sm:block" />

      {/* téléphone */}
      <div className="animate-float relative mx-auto w-[272px] rounded-[2.6rem] bg-anthracite p-[10px] shadow-2xl shadow-vert-fonce/35 ring-1 ring-white/10 sm:w-[292px]">
        <div className="relative overflow-hidden rounded-[2.1rem] bg-[#f4f0e6]">
          {/* encoche */}
          <div className="absolute left-1/2 top-2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-anthracite" />

          {/* barre d'état */}
          <div className="flex items-center justify-between px-5 pb-1 pt-2.5 text-[10px] font-semibold text-anthracite">
            <span>9:41</span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-vert" />
              <span>4G</span>
            </span>
          </div>

          <div className="px-3.5 pb-4 pt-2">
            <div className="mb-3 flex items-center justify-between px-1">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-widest text-anthracite/50">
                  Mes cartes
                </p>
                <p className="text-[15px] font-bold text-anthracite">Bonjour Awa 👋</p>
              </div>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-vert text-[11px] font-bold text-creme">
                A
              </span>
            </div>

            {/* carte de fidélité */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-vert to-vert-fonce p-4 text-creme shadow-lg shadow-vert/30">
              <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-or/20 blur-2xl" />
              <div className="pointer-events-none absolute -bottom-12 -left-10 h-32 w-32 rounded-full bg-vert-clair/50 blur-2xl" />

              <div className="relative flex items-start justify-between">
                <div>
                  <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-or">
                    Salon Awa Coiffure
                  </p>
                  <p className="mt-0.5 text-[19px] font-bold leading-tight">6 / 10 tampons</p>
                </div>
                <span className="rounded-full bg-or px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-anthracite">
                  Or
                </span>
              </div>

              <div className="relative mt-3.5 flex flex-wrap gap-1.5">
                {Array.from({ length: 10 }).map((_, i) => (
                  <Stamp key={i} filled={i < 6} />
                ))}
              </div>

              <div className="relative mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div className="h-full w-[60%] rounded-full bg-gradient-to-r from-or to-or-clair" />
              </div>

              <div className="relative mt-3 flex items-center justify-between rounded-xl bg-white/10 px-3 py-2 backdrop-blur-sm">
                <div>
                  <p className="text-[9px] uppercase tracking-wider text-creme/60">Récompense</p>
                  <p className="text-[12px] font-semibold">La 11e coiffure offerte</p>
                </div>
                <span className="text-lg" aria-hidden="true">✂️</span>
              </div>
            </div>

            {/* offre */}
            <div className="mt-2.5 flex items-center gap-3 rounded-2xl border border-or/60 bg-or/15 px-3.5 py-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-or text-base" aria-hidden="true">
                🎁
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-bold text-anthracite">
                  Tabaski · -10 % sur les tresses
                </p>
                <p className="text-[10px] text-anthracite/60">Jusqu’au 20</p>
              </div>
            </div>

            {/* bouton WhatsApp */}
            <div className="mt-2.5 flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-2.5 text-[12px] font-bold text-white shadow-md shadow-[#25D366]/30">
              <IconWhatsApp className="h-4 w-4" />
              Écrire sur WhatsApp
            </div>
            <p className="mt-2 text-center text-[9px] text-anthracite/45">
              Ajouter à l’écran d’accueil · Sans application
            </p>
          </div>
        </div>
      </div>

      {/* bulle WhatsApp */}
      <div className="animate-pop delay-3 absolute -left-2 top-24 z-20 w-[190px] rounded-2xl rounded-bl-md bg-white p-3 shadow-xl shadow-anthracite/15 ring-1 ring-black/5 sm:-left-10 sm:w-[205px]">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#128C7E]">
          <IconWhatsApp className="h-3.5 w-3.5 text-[#25D366]" />
          WhatsApp · Salon Awa
        </div>
        <p className="mt-1 text-[11.5px] leading-snug text-anthracite">
          <span className="font-bold">+1 tampon !</span> Plus que 3 avant votre coiffure offerte.
        </p>
        <p className="mt-1 text-right text-[9px] text-anthracite/40">9:41</p>
      </div>

      {/* repère récompense */}
      <div className="animate-pop delay-4 absolute -bottom-3 -right-1 z-20 w-[196px] rounded-2xl rounded-br-md bg-white p-3 shadow-xl shadow-anthracite/15 ring-1 ring-black/5 sm:-right-8 sm:w-[210px]">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-or text-anthracite">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m5 12.5 4.5 4.5L19 7" />
            </svg>
          </span>
          <div>
            <p className="text-[11px] font-bold text-anthracite">7e tampon validé</p>
            <p className="text-[10.5px] leading-tight text-anthracite/70">
              <span className="font-semibold text-vert">Plus que 3</span> avant la coiffure offerte
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
