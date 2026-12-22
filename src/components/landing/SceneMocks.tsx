import Image from "next/image";
import { IconCheck, IconQr, IconScan, IconWhatsApp } from "@/components/icons";

/** Affiche de comptoir avec le vrai QR code de la carte de démonstration. */
export function QrPoster({ qrDataUrl, commerce }: { qrDataUrl: string; commerce: string }) {
  return (
    <div className="rounded-2xl border border-anthracite/10 bg-white p-4 shadow-xl shadow-vert-fonce/10">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-vert">Carte de fidélité</p>
          <p className="truncate text-sm font-bold text-anthracite">{commerce}</p>
        </div>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-vert/10 text-vert">
          <IconQr className="h-4 w-4" />
        </span>
      </div>
      <div className="mx-auto mt-4 w-fit rounded-xl border border-anthracite/10 bg-white p-2">
        <Image
          src={qrDataUrl}
          alt={`QR code de la carte de fidélité ${commerce}`}
          width={148}
          height={148}
          unoptimized
          className="h-[148px] w-[148px]"
        />
      </div>
      <p className="mt-3 text-center text-xs font-semibold text-anthracite">
        Scannez pour prendre votre carte
      </p>
      <p className="mt-1 text-center text-[11px] text-anthracite/65">
        1. Scannez · 2. Entrez votre numéro · 3. C’est prêt
      </p>
    </div>
  );
}

/** Écran de validation d'un passage dans l'espace commerçant. */
export function ScannerMock() {
  return (
    <div className="rounded-2xl border border-anthracite/10 bg-white p-4 shadow-xl shadow-vert-fonce/10">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] font-bold text-anthracite">Scanner un passage</p>
        <span className="rounded-full bg-vert/10 px-2 py-0.5 text-[10px] font-bold text-vert">Salon Awa</span>
      </div>

      <div className="mt-3 flex gap-1 rounded-xl bg-creme p-1 text-[11px] font-semibold">
        <span className="flex-1 rounded-lg bg-white px-2 py-1.5 text-center text-anthracite shadow-sm">
          Numéro du client
        </span>
        <span className="flex-1 px-2 py-1.5 text-center text-anthracite/65">QR code</span>
      </div>

      <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-anthracite/10 bg-creme px-3 py-2">
        <span className="text-[12px] text-anthracite">+221 77 123 45 67</span>
        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-vert px-2.5 py-1 text-[10px] font-bold text-creme">
          <IconScan className="h-3 w-3" />
          Valider
        </span>
      </div>

      <div className="mt-3 rounded-xl border border-vert/20 bg-vert/5 p-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-vert text-xs font-bold text-creme">
            A
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-anthracite">Aminata D.</p>
            <p className="text-[11px] text-anthracite/70">7 / 10 tampons · plus que 3 avant la coupe offerte</p>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-vert">
          <IconWhatsApp className="h-3.5 w-3.5" />
          Message WhatsApp envoyé au client
        </div>
      </div>
    </div>
  );
}

/** Message WhatsApp réellement envoyé après un passage (texte de l'application). */
export function WhatsAppChatMock() {
  return (
    <div className="rounded-2xl border border-anthracite/10 bg-[#ece5dd] p-4 shadow-xl shadow-vert-fonce/10">
      <div className="flex items-center gap-2 rounded-xl bg-[#075e54] px-3 py-2 text-creme">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-[11px] font-bold">S</span>
        <div className="min-w-0">
          <p className="truncate text-xs font-bold">Salon Awa Coiffure</p>
          <p className="text-[10px] text-creme/75">Compte professionnel</p>
        </div>
        <IconWhatsApp className="ml-auto h-4 w-4 text-[#25D366]" />
      </div>

      <div className="mt-3 flex justify-start">
        <div className="max-w-[92%] rounded-xl rounded-tl-sm bg-white px-3 py-2 shadow-sm">
          <p className="text-[12px] leading-relaxed text-anthracite">
            +1 passage chez Salon Awa Coiffure ! Plus que 3 avant La 11e coiffure offerte.
          </p>
          <p className="mt-1 text-right text-[9px] text-anthracite/50">10:24</p>
        </div>
      </div>

      <div className="mt-2 flex justify-start">
        <div className="max-w-[92%] rounded-xl rounded-tl-sm bg-white px-3 py-2 shadow-sm">
          <p className="text-[12px] leading-relaxed text-anthracite">
            Bravo Aminata ! La 11e coiffure offerte vous attend chez Salon Awa Coiffure.
          </p>
          <p className="mt-1 text-right text-[9px] text-anthracite/50">Récompense prête</p>
        </div>
      </div>

      <p className="mt-3 text-center text-[10px] text-anthracite/65">
        Exemple de messages envoyés automatiquement après validation
      </p>
    </div>
  );
}

/** Aperçu fictif du tableau de bord commerçant, en HTML clair (pas d'illustration abstraite). */
export function DashboardMock() {
  return (
    <div className="rounded-2xl border border-anthracite/10 bg-white p-4 shadow-xl shadow-vert-fonce/10 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-vert text-sm font-bold text-creme">F</span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-vert">Espace commerçant</p>
            <p className="text-sm font-bold text-anthracite">Salon Awa Coiffure</p>
          </div>
        </div>
        <span className="rounded-full bg-or/25 px-2.5 py-1 text-[10px] font-bold text-anthracite">Exemple</span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {[
          { label: "Passages du jour", value: "14" },
          { label: "Clients actifs", value: "128" },
          { label: "À relancer", value: "6" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl bg-creme px-2.5 py-2">
            <p className="text-[9px] font-semibold uppercase tracking-wide text-anthracite/65">{s.label}</p>
            <p className="mt-1 text-xl font-bold leading-none text-anthracite">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 rounded-xl border border-anthracite/8 p-3">
        <p className="text-[11px] font-bold text-anthracite">Clients à relancer</p>
        <ul className="mt-2 space-y-2">
          {[
            { n: "Aminata D.", d: "21 jours sans visite", t: "bg-vert/10 text-vert" },
            { n: "Moussa S.", d: "Plus qu’1 tampon", t: "bg-or/30 text-anthracite" },
            { n: "Fatou B.", d: "Anniversaire demain", t: "bg-rose-100 text-rose-700" },
          ].map((c) => (
            <li key={c.n} className="flex items-center gap-2">
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${c.t}`}>
                {c.n[0]}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-semibold text-anthracite">{c.n}</p>
                <p className="truncate text-[10px] text-anthracite/65">{c.d}</p>
              </div>
              <span className="shrink-0 rounded-full bg-vert px-2 py-0.5 text-[10px] font-bold text-creme">Relancer</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[10px] text-anthracite/65">
        <IconCheck className="h-3 w-3 text-vert" />
        Aperçu fictif : les chiffres servent seulement d’exemple.
      </p>
    </div>
  );
}
