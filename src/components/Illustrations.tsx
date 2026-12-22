import { IconCheck, IconScan, IconStar, IconWhatsApp } from "./icons";

/* ------------------------------------------------------------------ */
/* Illustrations : scènes SVG et maquettes (couleurs de la marque)      */
/* ------------------------------------------------------------------ */

/** Scène « au comptoir » : le client montre son QR, le commerçant scanne, WhatsApp prévient. */
export function CounterIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 240"
      className={className}
      role="img"
      aria-label="Un client présente son QR code au commerçant qui le scanne, puis reçoit un message WhatsApp"
    >
      <defs>
        <linearGradient id="ci-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0F5B3A" />
          <stop offset="1" stopColor="#0A3F28" />
        </linearGradient>
        <linearGradient id="ci-card" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1C7A52" />
          <stop offset="1" stopColor="#0F5B3A" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="360" height="240" rx="26" fill="url(#ci-bg)" />
      <circle cx="312" cy="40" r="56" fill="#F2B632" opacity="0.16" />
      <circle cx="40" cy="212" r="70" fill="#1C7A52" opacity="0.35" />

      {/* auvent du commerce */}
      <g>
        <rect x="20" y="22" width="132" height="58" rx="12" fill="#FAF7F0" />
        <rect x="20" y="22" width="132" height="20" rx="10" fill="#F2B632" />
        <circle cx="42" cy="57" r="11" fill="#0F5B3A" />
        <path d="M37 63V51h11M37 57.5h8" stroke="#FAF7F0" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <circle cx="57" cy="50" r="3" fill="#F2B632" />
        <rect x="58" y="50" width="76" height="7" rx="3.5" fill="#1E2A26" opacity="0.85" />
        <rect x="58" y="62" width="48" height="5" rx="2.5" fill="#1E2A26" opacity="0.3" />
      </g>

      {/* présentoir à cartes à tampons */}
      <g transform="translate(24 100)">
        <rect x="0" y="0" width="140" height="86" rx="16" fill="url(#ci-card)" />
        <rect x="14" y="14" width="52" height="7" rx="3.5" fill="#F2B632" />
        <rect x="14" y="28" width="84" height="10" rx="5" fill="#FAF7F0" opacity="0.92" />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} transform={`translate(${14 + i * 22} 52)`}>
            <circle cx="9" cy="9" r="9" fill={i < 4 ? "#F2B632" : "none"} stroke={i < 4 ? "#F2B632" : "#FAF7F0"} strokeOpacity={i < 4 ? 1 : 0.4} strokeDasharray={i < 4 ? undefined : "3 3"} strokeWidth="1.6" />
            {i < 4 && <path d="M5 9.2l2.7 2.7L13 6.4" stroke="#0A3F28" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        ))}
        <rect x="14" y="74" width="112" height="4" rx="2" fill="#FAF7F0" opacity="0.18" />
        <rect x="14" y="74" width="72" height="4" rx="2" fill="#F2B632" />
      </g>

      {/* téléphone du client avec QR */}
      <g transform="translate(196 34)">
        <rect x="0" y="0" width="94" height="172" rx="20" fill="#1E2A26" />
        <rect x="6" y="6" width="82" height="160" rx="15" fill="#FAF7F0" />
        <rect x="34" y="11" width="26" height="5" rx="2.5" fill="#1E2A26" />
        <rect x="16" y="26" width="62" height="7" rx="3.5" fill="#1E2A26" opacity="0.75" />
        <rect x="16" y="39" width="40" height="5" rx="2.5" fill="#1E2A26" opacity="0.3" />
        {/* QR */}
        <rect x="19" y="54" width="56" height="56" rx="8" fill="#fff" stroke="#0F5B3A" strokeOpacity="0.15" />
        <g fill="#1E2A26">
          <rect x="25" y="60" width="16" height="16" rx="2" /><rect x="53" y="60" width="16" height="16" rx="2" /><rect x="25" y="88" width="16" height="16" rx="2" />
          <rect x="66" y="88" width="4" height="4" /><rect x="60" y="94" width="5" height="5" /><rect x="45" y="62" width="4" height="4" /><rect x="45" y="70" width="4" height="8" /><rect x="51" y="80" width="8" height="4" /><rect x="46" y="86" width="4" height="4" /><rect x="62" y="80" width="4" height="4" />
        </g>
        <g fill="#0F5B3A">
          <rect x="29" y="64" width="8" height="8" rx="1.5" /><rect x="57" y="64" width="8" height="8" rx="1.5" /><rect x="29" y="92" width="8" height="8" rx="1.5" />
        </g>
        <rect x="16" y="120" width="62" height="22" rx="11" fill="#0F5B3A" />
        <path d="M27 131h14m-5-5l5 5-5 5" stroke="#FAF7F0" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" transform="translate(12 0)" />
        <rect x="28" y="150" width="38" height="5" rx="2.5" fill="#1E2A26" opacity="0.25" />
      </g>

      {/* faisceau de scan */}
      <g opacity="0.9">
        <path d="M186 78 L204 86 M186 132 L204 124" stroke="#F2B632" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="4 5" />
      </g>

      {/* notification WhatsApp */}
      <g transform="translate(160 150)">
        <rect x="0" y="0" width="168" height="58" rx="16" fill="#fff" />
        <circle cx="26" cy="29" r="15" fill="#25D366" />
        <path d="M20 24c0 11 7 18 18 18l3-5-5-2-2 2c-3-1-5-3-6-6l2-2-2-5z" fill="#fff" />
        <rect x="48" y="15" width="80" height="7" rx="3.5" fill="#1E2A26" />
        <rect x="48" y="28" width="104" height="5" rx="2.5" fill="#1E2A26" opacity="0.45" />
        <rect x="48" y="38" width="64" height="5" rx="2.5" fill="#0F5B3A" opacity="0.8" />
      </g>
    </svg>
  );
}

/** Maquette du tableau de bord commerçant (statistiques, graphique, à relancer). */
export function DashboardIllustration() {
  const bars = [38, 52, 44, 70, 58, 86, 64];
  return (
    <div className="relative overflow-hidden rounded-[26px] border border-anthracite/10 bg-white p-4 shadow-2xl shadow-vert-fonce/15 sm:p-6">
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-or/20 blur-3xl" />
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-vert text-creme">
            <span className="text-sm font-bold">F</span>
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-vert">Espace commerçant</p>
            <p className="text-sm font-bold text-anthracite">Salon Awa Coiffure</p>
          </div>
        </div>
                <span className="rounded-full bg-or/25 px-3 py-1 text-[11px] font-bold text-anthracite">Exemple</span>
      </div>
      <p className="relative mt-1 text-[10px] font-medium uppercase tracking-wider text-anthracite/60">
        Aperçu fictif du tableau de bord
      </p>

      <div className="relative mt-4 grid grid-cols-3 gap-2.5">
        {
          [
          { label: "Passages du jour", value: "14", delta: "+3" },
          { label: "Clients actifs", value: "128", delta: "+9" },
          { label: "Taux de retour", value: "62 %", delta: "+4 pts" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl bg-creme p-3">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-anthracite/60">{s.label}</p>
            <p className="mt-1 text-xl font-bold leading-none text-anthracite sm:text-2xl">{s.value}</p>
            <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-vert/10 px-1.5 py-0.5 text-[10px] font-bold text-vert">
              ▲ {s.delta}
            </p>
          </div>
        ))}
      </div>

      <div className="relative mt-3 grid gap-3 sm:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-2xl border border-anthracite/8 p-3.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-anthracite">Passages · 7 derniers jours</p>
            <span className="text-[10px] font-semibold text-anthracite/45">48 passages</span>
          </div>
          <div className="mt-3 flex h-28 items-stretch gap-2">
            {bars.map((h, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <div
                  className={`animate-bar w-full rounded-t-lg ${i === 5 ? "bg-vert" : "bg-vert/25"}`}
                  style={{ height: `${h * 0.82}%`, animationDelay: `${i * 70}ms` }}
                />
                <span className="text-[9px] font-medium text-anthracite/40">{["L", "M", "M", "J", "V", "S", "D"][i]}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-anthracite/8 p-3.5">
          <p className="text-xs font-bold text-anthracite">À relancer</p>
          <ul className="mt-2.5 space-y-2">
            {[
              { n: "Aminata D.", d: "21 jours sans visite" },
              { n: "Moussa S.", d: "Plus qu’1 tampon" },
              { n: "Fatou B.", d: "Anniversaire demain" },
            ].map((c, i) => (
              <li key={c.n} className="flex items-center gap-2">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${["bg-vert/10 text-vert", "bg-or/30 text-anthracite", "bg-rose-100 text-rose-700"][i]}`}>
                  {c.n[0]}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-semibold text-anthracite">{c.n}</p>
                  <p className="truncate text-[10px] text-anthracite/50">{c.d}</p>
                </div>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
                  <IconWhatsApp className="h-3.5 w-3.5" />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Trois rôles : client, employé, patron. Chaque panneau montre une mini-scène. */
export function RoleIllustration({ kind }: { kind: "client" | "staff" | "owner" }) {
  if (kind === "client") {
    return (
      <svg viewBox="0 0 260 150" className="h-full w-full" aria-hidden="true">
        <rect width="260" height="150" rx="20" fill="#F2B632" opacity="0.16" />
        <g transform="translate(86 14)">
          <rect width="88" height="122" rx="18" fill="#1E2A26" />
          <rect x="6" y="6" width="76" height="110" rx="13" fill="#FAF7F0" />
          <rect x="18" y="18" width="52" height="56" rx="10" fill="#0F5B3A" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={27 + (i % 3) * 17} cy={32 + Math.floor(i / 3) * 17} r="6" fill={i < 5 ? "#F2B632" : "none"} stroke={i < 5 ? "none" : "#FAF7F0"} strokeOpacity="0.4" strokeDasharray="2 2" />
          ))}
          <rect x="18" y="84" width="52" height="8" rx="4" fill="#1E2A26" opacity="0.15" />
          <rect x="18" y="84" width="36" height="8" rx="4" fill="#F2B632" />
          <rect x="18" y="100" width="40" height="6" rx="3" fill="#1E2A26" opacity="0.5" />
        </g>
        <circle cx="52" cy="52" r="18" fill="#F2B632" />
        <path d="M45 52l5 5 9-10" stroke="#0F5B3A" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="208" cy="94" r="18" fill="#25D366" />
        <path d="M201 88c0 12 8 20 20 20l3-6-6-2-2 2c-3-1-6-4-7-7l2-2-2-5z" fill="#fff" />
      </svg>
    );
  }
  if (kind === "staff") {
    return (
      <svg viewBox="0 0 260 150" className="h-full w-full" aria-hidden="true">
        <rect width="260" height="150" rx="20" fill="#0F5B3A" opacity="0.1" />
        <g transform="translate(92 22)">
          <rect x="0" y="0" width="76" height="106" rx="18" fill="#0F5B3A" />
          <rect x="7" y="7" width="62" height="92" rx="13" fill="#FAF7F0" />
          <rect x="17" y="20" width="42" height="42" rx="8" fill="none" stroke="#1E2A26" strokeOpacity="0.15" />
          <rect x="22" y="25" width="12" height="12" rx="2" fill="#1E2A26" /><rect x="42" y="25" width="12" height="12" rx="2" fill="#1E2A26" /><rect x="22" y="45" width="12" height="12" rx="2" fill="#1E2A26" /><rect x="40" y="43" width="5" height="5" fill="#1E2A26" /><rect x="47" y="49" width="6" height="6" fill="#1E2A26" />
          <rect x="17" y="72" width="42" height="12" rx="6" fill="#0F5B3A" />
        </g>
        {/* cadre de scan */}
        <g stroke="#F2B632" strokeWidth="4" fill="none" strokeLinecap="round">
          <path d="M92 34h22M92 34v18" />
          <path d="M186 34h-22M186 34v18" />
          <path d="M92 120h22M92 120V102" />
          <path d="M186 120h-22M186 120V102" />
        </g>
        <rect x="88" y="76" width="102" height="4" rx="2" fill="#F2B632" opacity="0.9" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 260 150" className="h-full w-full" aria-hidden="true">
      <rect width="260" height="150" rx="20" fill="#1E2A26" opacity="0.06" />
      <g transform="translate(24 24)">
        <rect width="212" height="102" rx="14" fill="#fff" stroke="#1E2A26" strokeOpacity="0.08" />
        <rect x="14" y="14" width="70" height="8" rx="4" fill="#1E2A26" opacity="0.7" />
        <rect x="14" y="28" width="44" height="5" rx="2.5" fill="#1E2A26" opacity="0.3" />
        <g>
          {[36, 52, 40, 66, 50, 74].map((h, i) => (
            <rect key={i} x={118 + i * 13} y={78 - h} width="8" height={h} rx="3" fill={i === 5 ? "#F2B632" : "#0F5B3A"} opacity={i === 5 ? 1 : 0.4} />
          ))}
        </g>
        <rect x="14" y="48" width="76" height="18" rx="6" fill="#0F5B3A" opacity="0.1" />
        <rect x="20" y="54" width="40" height="6" rx="3" fill="#0F5B3A" opacity="0.7" />
        <rect x="14" y="72" width="76" height="18" rx="6" fill="#F2B632" opacity="0.25" />
        <rect x="20" y="78" width="52" height="6" rx="3" fill="#1E2A26" opacity="0.6" />
      </g>
    </svg>
  );
}

/** Illustration des trois étapes (carte, QR, validation). */
export function StepIllustration({ step }: { step: 0 | 1 | 2 }) {
  if (step === 0) {
    return (
      <svg viewBox="0 0 220 120" className="h-full w-full" aria-hidden="true">
        <rect width="220" height="120" rx="18" fill="#0F5B3A" opacity="0.07" />
        <rect x="26" y="26" width="168" height="72" rx="16" fill="#0F5B3A" />
        <circle cx="52" cy="48" r="12" fill="#FAF7F0" />
        <path d="M47 54V42h11M47 48h8" stroke="#0F5B3A" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="59" cy="43" r="3.4" fill="#F2B632" />
        <rect x="74" y="42" width="70" height="9" rx="4.5" fill="#F2B632" />
        <rect x="74" y="57" width="100" height="7" rx="3.5" fill="#FAF7F0" opacity="0.9" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={70 + i * 17} cy="80" r="5.5" fill={i < 3 ? "#F2B632" : "none"} stroke={i < 3 ? "none" : "#FAF7F0"} strokeOpacity="0.4" strokeDasharray="2 2" />
        ))}
        <rect x="160" y="62" width="34" height="28" rx="8" fill="#fff" />
        <path d="M166 70h8v8h-8zm14 0h8v8h-8zm-14 12h8v3h-8zm12 4h4v4h-4zm6-8h4v4h-4z" fill="#1E2A26" />
      </svg>
    );
  }
  if (step === 1) {
    return (
      <svg viewBox="0 0 220 120" className="h-full w-full" aria-hidden="true">
        <rect width="220" height="120" rx="18" fill="#F2B632" opacity="0.14" />
        {/* affiche */}
        <rect x="66" y="14" width="88" height="96" rx="8" fill="#fff" stroke="#1E2A26" strokeOpacity="0.1" />
        <rect x="78" y="24" width="42" height="7" rx="3.5" fill="#0F5B3A" />
        <rect x="78" y="36" width="64" height="5" rx="2.5" fill="#1E2A26" opacity="0.3" />
        <rect x="88" y="48" width="44" height="44" rx="5" fill="#fff" stroke="#0F5B3A" strokeOpacity="0.2" />
        <g fill="#1E2A26">
          <rect x="94" y="54" width="13" height="13" rx="2" /><rect x="113" y="54" width="13" height="13" rx="2" /><rect x="94" y="73" width="13" height="13" rx="2" />
          <rect x="128" y="72" width="4" height="4" /><rect x="120" y="80" width="5" height="5" /><rect x="110" y="70" width="4" height="4" />
        </g>
        <g fill="#0F5B3A">
          <rect x="98" y="58" width="5" height="5" /><rect x="117" y="58" width="5" height="5" /><rect x="98" y="77" width="5" height="5" />
        </g>
        {/* téléphone qui scanne */}
        <g transform="translate(146 46)">
          <rect width="50" height="66" rx="12" fill="#1E2A26" />
          <rect x="5" y="5" width="40" height="56" rx="8" fill="#FAF7F0" />
          <rect x="13" y="16" width="24" height="24" rx="4" fill="#0F5B3A" opacity="0.15" />
          <rect x="13" y="46" width="24" height="6" rx="3" fill="#0F5B3A" />
        </g>
        <path d="M150 78l-6 6 6 6M196 78l6 6-6 6" stroke="#F2B632" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 120" className="h-full w-full" aria-hidden="true">
      <rect width="220" height="120" rx="18" fill="#1E2A26" opacity="0.06" />
      <g transform="translate(58 18)">
        <rect width="104" height="88" rx="16" fill="#fff" stroke="#1E2A26" strokeOpacity="0.08" />
        <circle cx="30" cy="34" r="14" fill="#F2B632" />
        <path d="M24 34l4.5 4.5L37 29" stroke="#0F5B3A" strokeWidth="3.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="52" y="26" width="38" height="7" rx="3.5" fill="#1E2A26" opacity="0.8" />
        <rect x="52" y="38" width="28" height="5" rx="2.5" fill="#0F5B3A" opacity="0.7" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <circle key={i} cx={22 + i * 12} cy="66" r="4.6" fill={i < 5 ? "#F2B632" : "#1E2A26"} fillOpacity={i < 5 ? 1 : 0.12} />
        ))}
      </g>
      <g transform="translate(154 16)">
        <rect width="50" height="34" rx="10" fill="#25D366" />
        <path d="M14 8c0 10 7 16 16 16l3-5-5-2-2 2c-3-1-5-3-6-6l2-2-2-4z" fill="#fff" transform="translate(3 1) scale(0.85)" />
      </g>
      <rect x="154" y="62" width="44" height="30" rx="10" fill="#0F5B3A" />
      <rect x="162" y="72" width="28" height="4" rx="2" fill="#FAF7F0" opacity="0.85" />
      <rect x="162" y="80" width="18" height="4" rx="2" fill="#F2B632" />
    </svg>
  );
}

/** Panneau illustré des pages de connexion / inscription. */
export function AuthIllustration({ variant }: { variant: "login" | "signup" | "admin" }) {
  if (variant === "admin") {
    return (
      <svg viewBox="0 0 320 200" className="h-full w-full" role="img" aria-label="Tableau de bord de l’équipe Fidéo Card">
        <rect width="320" height="200" rx="24" fill="#fff" fillOpacity="0.06" stroke="#fff" strokeOpacity="0.12" />
        <rect x="20" y="20" width="120" height="10" rx="5" fill="#F2B632" />
        <rect x="20" y="40" width="180" height="7" rx="3.5" fill="#FAF7F0" opacity="0.4" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${20 + i * 72} 66)`}>
            <rect width="62" height="52" rx="12" fill="#FAF7F0" fillOpacity="0.1" />
            <circle cx="16" cy="16" r="7" fill={i === 1 ? "#F2B632" : "#1C7A52"} />
            <rect x="10" y="32" width="34" height="9" rx="4.5" fill="#FAF7F0" opacity="0.9" />
          </g>
        ))}
        <g transform="translate(20 134)">
          <rect width="280" height="46" rx="12" fill="#FAF7F0" fillOpacity="0.08" />
          {[26, 40, 30, 54, 38, 62, 44, 70, 50, 34, 48, 58].map((h, i) => (
            <rect key={i} x={14 + i * 21} y={38 - h * 0.45} width="11" height={h * 0.45} rx="3" fill={i === 9 ? "#F2B632" : "#1C7A52"} />
          ))}
        </g>
        <circle cx="286" cy="34" r="22" fill="#F2B632" fillOpacity="0.2" />
        <path d="M278 34l6 6 11-12" stroke="#F2B632" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (variant === "signup") {
    return (
      <svg viewBox="0 0 320 200" className="h-full w-full" role="img" aria-label="Aperçu d’une carte de fidélité en cours de création">
        <g transform="rotate(-4 160 100)">
          <rect x="34" y="30" width="252" height="140" rx="20" fill="#0A3F28" fillOpacity="0.55" stroke="#FAF7F0" strokeOpacity="0.15" />
          <rect x="54" y="50" width="80" height="10" rx="5" fill="#F2B632" />
          <rect x="54" y="70" width="150" height="14" rx="7" fill="#FAF7F0" />
          <rect x="54" y="92" width="110" height="9" rx="4.5" fill="#FAF7F0" opacity="0.45" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <g key={i} transform={`translate(${54 + i * 28} 122)`}>
              <circle cx="11" cy="11" r="10" fill={i < 5 ? "#F2B632" : "none"} stroke={i < 5 ? "none" : "#FAF7F0"} strokeOpacity="0.35" strokeDasharray="3 3" strokeWidth="1.6" />
              {i < 5 && <path d="M6 11l3.4 3.4L16 7.6" stroke="#0A3F28" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            </g>
          ))}
        </g>
        <g transform="translate(232 18)">
          <rect width="72" height="54" rx="14" fill="#F2B632" />
          <circle cx="22" cy="24" r="12" fill="#1E2A26" fillOpacity="0.85" />
          <path d="M16 24l4 4 8-9" stroke="#F2B632" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="40" y="18" width="22" height="6" rx="3" fill="#1E2A26" fillOpacity="0.8" />
          <rect x="40" y="29" width="16" height="5" rx="2.5" fill="#1E2A26" fillOpacity="0.5" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 320 200" className="h-full w-full" role="img" aria-label="Carte de fidélité, tampons et messages WhatsApp">
      <rect width="320" height="200" rx="24" fill="#0A3F28" fillOpacity="0.45" stroke="#FAF7F0" strokeOpacity="0.12" />
      <g transform="translate(28 28)">
        <rect width="150" height="92" rx="16" fill="#FAF7F0" />
        <rect x="16" y="16" width="44" height="7" rx="3.5" fill="#0F5B3A" />
        <rect x="16" y="30" width="76" height="10" rx="5" fill="#1E2A26" opacity="0.8" />
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={25 + i * 24} cy="64" r="9" fill={i < 4 ? "#F2B632" : "none"} stroke={i < 4 ? "none" : "#1E2A26"} strokeOpacity="0.2" strokeDasharray="3 3" />
        ))}
      </g>
      <g transform="translate(170 86)">
        <rect width="126" height="56" rx="14" fill="#fff" />
        <circle cx="24" cy="28" r="13" fill="#25D366" />
        <path d="M18 22c0 10 7 16 16 16l3-5-5-2-2 2c-3-1-5-3-6-6l2-2-2-4z" fill="#fff" transform="translate(3 3) scale(0.8)" />
        <rect x="44" y="15" width="62" height="7" rx="3.5" fill="#1E2A26" />
        <rect x="44" y="28" width="70" height="5" rx="2.5" fill="#1E2A26" opacity="0.4" />
        <rect x="44" y="38" width="40" height="5" rx="2.5" fill="#0F5B3A" opacity="0.8" />
      </g>
      <g transform="translate(228 24)">
        <rect width="66" height="44" rx="12" fill="#F2B632" />
        <path d="M18 22l7 7 14-15" stroke="#0F5B3A" strokeWidth="3.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g transform="translate(26 140)">
        <rect width="120" height="36" rx="12" fill="#FAF7F0" fillOpacity="0.1" />
        <circle cx="20" cy="18" r="8" fill="#1C7A52" />
        <rect x="36" y="11" width="56" height="6" rx="3" fill="#FAF7F0" opacity="0.8" />
        <rect x="36" y="22" width="38" height="5" rx="2.5" fill="#FAF7F0" opacity="0.4" />
      </g>
    </svg>
  );
}

/** Petits repères visuels pour la section « avant / après ». */
export function BeforeAfterIllustration({ after }: { after: boolean }) {
  if (!after) {
    return (
      <svg viewBox="0 0 200 110" className="h-full w-full" aria-hidden="true">
        <rect width="200" height="110" rx="16" fill="#1E2A26" opacity="0.06" />
        {/* carte papier froissée + tampon qui s'efface */}
        <g transform="rotate(-6 60 55)">
          <rect x="24" y="24" width="72" height="62" rx="6" fill="#fff" stroke="#1E2A26" strokeOpacity="0.15" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={36 + (i % 3) * 22} cy={40 + Math.floor(i / 3) * 22} r="7" fill={i < 2 ? "#1E2A26" : "none"} fillOpacity={i < 2 ? 0.18 : 1} stroke="#1E2A26" strokeOpacity="0.2" strokeDasharray="2 2" />
          ))}
        </g>
        <g transform="translate(122 38)">
          <circle cx="26" cy="18" r="17" fill="#1E2A26" fillOpacity="0.12" />
          <path d="M18 18l6 6 11-12" stroke="#1E2A26" strokeOpacity="0.35" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <rect x="118" y="76" width="60" height="7" rx="3.5" fill="#1E2A26" opacity="0.15" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 110" className="h-full w-full" aria-hidden="true">
      <rect width="200" height="110" rx="16" fill="#F2B632" opacity="0.15" />
      <g transform="rotate(-4 70 52)">
        <rect x="26" y="20" width="92" height="64" rx="12" fill="#0F5B3A" />
        <rect x="38" y="32" width="34" height="6" rx="3" fill="#F2B632" />
        <rect x="38" y="44" width="58" height="8" rx="4" fill="#FAF7F0" />
        {[0, 1, 2, 3].map((i) => (
          <circle key={i} cx={44 + i * 16} cy="66" r="5.6" fill={i < 3 ? "#F2B632" : "none"} stroke={i < 3 ? "none" : "#FAF7F0"} strokeOpacity="0.4" />
        ))}
      </g>
      <g transform="translate(128 30)">
        <circle cx="24" cy="24" r="22" fill="#25D366" />
        <path d="M16 17c0 11 8 19 19 19l3-6-6-2-2 2c-3-1-6-3-7-7l2-2-2-5z" fill="#fff" transform="translate(3 3) scale(0.85)" />
      </g>
      <g transform="translate(136 78)">
        <circle cx="14" cy="14" r="12" fill="#F2B632" />
        <path d="M9 14l3.6 3.6L19 10" stroke="#0F5B3A" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/** Petites pastilles illustrées des fonctionnalités (bandeau de carte). */
export function FeatureArt({ index }: { index: number }) {
  const kinds = ["stamps", "qr", "phone", "chat", "growth", "chart"] as const;
  const kind = kinds[index % kinds.length];
  const base = "pointer-events-none absolute inset-x-0 top-0 h-[92px] overflow-hidden rounded-t-3xl";
  if (kind === "stamps") {
    return (
      <div className={`${base} bg-gradient-to-br from-vert/10 via-vert/5 to-transparent`} aria-hidden="true">
        <div className="absolute right-5 top-6 flex rotate-[-4deg] items-center gap-1.5 rounded-2xl bg-vert p-2.5 shadow-lg shadow-vert/20">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i} className={`flex h-5 w-5 items-center justify-center rounded-full ${i < 4 ? "bg-or text-vert-fonce" : "border border-dashed border-white/40"}`}>
              {i < 4 && <IconCheck className="h-3 w-3" strokeWidth={3} />}
            </span>
          ))}
        </div>
        <div className="absolute left-5 top-5 h-6 w-14 rounded-full bg-white shadow-sm ring-1 ring-anthracite/5" />
        <div className="absolute left-5 top-14 h-3 w-10 rounded-full bg-anthracite/10" />
      </div>
    );
  }
  if (kind === "qr") {
    return (
      <div className={`${base} bg-gradient-to-br from-or/20 via-or/5 to-transparent`} aria-hidden="true">
        <div className="absolute right-6 top-4 grid h-16 w-16 rotate-3 grid-cols-4 gap-0.5 rounded-xl bg-white p-2 shadow-md ring-1 ring-anthracite/5">
          {Array.from({ length: 16 }).map((_, i) => (
            <span key={i} className={`rounded-[2px] ${[0, 1, 2, 4, 5, 6, 8, 10, 11, 13, 15].includes(i) ? "bg-anthracite" : "bg-transparent"}`} />
          ))}
        </div>
        <div className="absolute left-5 top-5 flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-vert shadow-sm ring-1 ring-anthracite/5">
          <IconScan className="h-3 w-3" /> Scanner
        </div>
        <div className="absolute left-5 top-12 h-3 w-20 rounded-full bg-anthracite/10" />
      </div>
    );
  }
  if (kind === "phone") {
    return (
      <div className={`${base} bg-gradient-to-br from-sky-100/70 via-sky-50 to-transparent`} aria-hidden="true">
        <div className="absolute left-1/2 top-3 h-[110px] w-16 -translate-x-1/2 rounded-t-2xl bg-anthracite p-1">
          <div className="h-full rounded-t-xl bg-creme p-1.5">
            <div className="mx-auto h-1 w-5 rounded-full bg-anthracite/70" />
            <div className="mt-2 h-2 w-full rounded bg-vert/20" />
            <div className="mt-1.5 h-2 w-2/3 rounded bg-vert/20" />
            <div className="mt-2 h-6 w-full rounded-md bg-vert" />
          </div>
        </div>
        <div className="absolute left-6 top-6 rounded-full bg-white px-2 py-1 text-[10px] font-bold text-anthracite shadow-sm ring-1 ring-anthracite/5">+221 77 000 00 00</div>
      </div>
    );
  }
  if (kind === "chat") {
    return (
      <div className={`${base} bg-gradient-to-br from-[#25D366]/12 via-[#25D366]/5 to-transparent`} aria-hidden="true">
        <div className="absolute right-6 top-4 w-32 rotate-2 rounded-2xl rounded-br-md bg-white p-2.5 shadow-md ring-1 ring-anthracite/5">
          <div className="flex items-center gap-1.5 text-[9px] font-bold text-[#128C7E]"><IconWhatsApp className="h-3 w-3 text-[#25D366]" /> Salon Awa</div>
          <div className="mt-1.5 h-2 w-full rounded bg-anthracite/15" />
          <div className="mt-1 h-2 w-2/3 rounded bg-anthracite/10" />
        </div>
        <div className="absolute left-5 top-5 w-24 -rotate-3 rounded-full bg-or px-2.5 py-1 text-center text-[10px] font-bold text-anthracite shadow-sm">Relance auto</div>
      </div>
    );
  }
  if (kind === "growth") {
    return (
      <div className={`${base} bg-gradient-to-br from-violet-100/60 via-violet-50/40 to-transparent`} aria-hidden="true">
        <div className="absolute right-8 top-5 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-md ring-4 ring-or/40">
          <IconStar className="h-6 w-6 text-or" />
        </div>
        <div className="absolute left-5 top-5 rounded-full bg-vert px-2.5 py-1 text-[10px] font-bold text-creme shadow-sm">+1 filleul</div>
        <div className="absolute left-5 top-12 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-anthracite shadow-sm ring-1 ring-anthracite/5">-10 % offert</div>
      </div>
    );
  }
  return (
    <div className={`${base} bg-gradient-to-br from-vert/8 via-creme to-transparent`} aria-hidden="true">
      <div className="absolute inset-x-6 bottom-2 top-4 flex items-end gap-1.5 rounded-xl bg-white/80 p-3 shadow-sm ring-1 ring-anthracite/5">
        {[34, 52, 40, 68, 56, 84, 62].map((h, i) => (
          <span key={i} className={`flex-1 rounded-t-md ${i === 5 ? "bg-vert" : "bg-vert/20"}`} style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  );
}
