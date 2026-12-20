"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { qrToken } from "@/lib/qr";
import { timeAgo } from "@/lib/ui";
import { LogoutButton } from "@/components/app/LogoutButton";

export type ClientCardData = {
  membershipId: number;
  merchantNom: string;
  slug: string;
  fond: string;
  accent: string;
  type: "stamps" | "points" | "tiers";
  description: string;
  solde: number;
  niveau: string;
  tampons: number;
  rewards: { id: number; seuil: number; libelle: string; type: string }[];
  finalLibelle: string | null;
  finalSeuil: number;
  ready: boolean;
  restLabel: string;
  progress: number;
  visits: number;
  lastVisit: string | null;
  offers: { titre: string; texte: string }[];
  whatsappLink: string;
  referralUrl: string;
  parrainages: number;
  wheel: { available: boolean; canSpin: boolean; nextSpin: string | null; prizes: string[] };
  consentement: boolean;
};

function darken(hex: string, amount = 0.4): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const r = Math.round(((n >> 16) & 255) * (1 - amount));
  const g = Math.round(((n >> 8) & 255) * (1 - amount));
  const b = Math.round((n & 255) * (1 - amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function QrModal({ membershipId, merchantNom, fond, accent, onClose }: { membershipId: number; merchantNom: string; fond: string; accent: string; onClose: () => void }) {
  const [img, setImg] = useState("");
  const [token, setToken] = useState("");

  useEffect(() => {
    let active = true;
    async function refresh() {
      const t = qrToken(membershipId);
      const url = await QRCode.toDataURL(t, { width: 280, margin: 1, color: { dark: fond, light: "#FFFFFF" } });
      if (active) { setImg(url); setToken(t); }
    }
    refresh();
    const timer = setInterval(refresh, 15000);
    return () => { active = false; clearInterval(timer); };
  }, [membershipId, fond]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-anthracite/70 p-4" role="dialog" aria-modal="true" aria-label="Mon QR code">
      <div className="w-full max-w-xs rounded-3xl bg-white p-6 text-center shadow-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: fond }}>{merchantNom}</p>
        <h3 className="mt-1 text-lg font-bold text-anthracite">Montrez ce code au comptoir</h3>
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt="QR code de ma carte" className="mx-auto mt-4 h-56 w-56 rounded-2xl" />
        ) : (
          <div className="mx-auto mt-4 h-56 w-56 animate-pulse rounded-2xl bg-creme" />
        )}
        <p className="mt-3 text-xs text-anthracite/55">Ce code change chaque minute : une capture d&apos;écran ancienne est refusée.</p>
        <p className="sr-only" data-token={token}>QR dynamique</p>
        <button type="button" onClick={onClose} className="mt-4 min-h-[46px] w-full rounded-full px-5 py-2.5 text-sm font-bold text-anthracite" style={{ background: accent }}>
          Fermer
        </button>
      </div>
    </div>
  );
}

export function ClientCards({ prenom, cards }: { prenom: string; cards: ClientCardData[] }) {
  const router = useRouter();
  const [qrFor, setQrFor] = useState<ClientCardData | null>(null);
  const [wheelMsg, setWheelMsg] = useState<Record<number, string>>({});
  const [copied, setCopied] = useState<number | null>(null);
  const [busy, setBusy] = useState<number | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  async function spin(id: number) {
    setBusy(id);
    const res = await fetch("/api/wheel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ membership_id: id }),
    });
    const json = await res.json();
    setBusy(null);
    setWheelMsg((prev) => ({ ...prev, [id]: json.ok ? `🎉 Vous gagnez : ${json.prize}. ${json.bonus ?? ""}` : json.error ?? "Erreur." }));
    if (json.ok) router.refresh();
  }

  async function copyLink(id: number, url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(id);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  }

  async function unsubscribe(id: number) {
    if (!window.confirm("Ne plus recevoir de messages de ce commerce ? Vos points restent valables.")) return;
    await fetch("/api/client/unsubscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ membership_id: id }),
    });
    router.refresh();
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-6">
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-anthracite/50">Fidéo Card</p>
          <h1 className="text-2xl font-bold text-anthracite">Mes cartes</h1>
          <p className="text-sm text-anthracite/60">Bonjour {prenom} 👋</p>
        </div>
        <LogoutButton />
      </header>

      {cards.length === 0 && (
        <div className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-black/5">
          <p className="text-anthracite/70">Vous n&apos;avez pas encore de carte de fidélité.</p>
          <a href="/bons-plans" className="mt-3 inline-block min-h-[46px] rounded-full bg-vert px-5 py-3 text-sm font-bold text-creme">Découvrir les commerces</a>
        </div>
      )}

      {cards.map((c) => (
        <article key={c.membershipId} className="overflow-hidden rounded-3xl bg-white shadow-lg shadow-vert-fonce/10 ring-1 ring-black/5">
          <div className="p-5 text-creme" style={{ background: `linear-gradient(135deg, ${c.fond}, ${darken(c.fond)})` }}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: c.accent }}>{c.merchantNom}</p>
                <p className="mt-1 text-2xl font-bold leading-tight">
                  {c.solde} {c.type === "stamps" ? `/ ${c.tampons} tampons` : "points"}
                </p>
              </div>
              <span className="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase text-anthracite" style={{ background: c.accent }}>{c.niveau}</span>
            </div>

            {c.type === "stamps" ? (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {Array.from({ length: Math.min(c.tampons, 30) }).map((_, i) => (
                  <span
                    key={i}
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-bold"
                    style={i < c.solde ? { background: c.accent, borderColor: c.accent, color: "#1E2A26" } : { borderColor: "rgba(255,255,255,0.35)", color: "rgba(255,255,255,0.5)" }}
                  >
                    {i < c.solde ? "✓" : "+1"}
                  </span>
                ))}
              </div>
            ) : (
              <div className="mt-4">
                <div className="h-3 overflow-hidden rounded-full bg-white/20">
                  <div className="h-full rounded-full" style={{ width: `${c.progress}%`, background: c.accent }} />
                </div>
                <p className="mt-1.5 text-xs text-white/75">{c.restLabel}</p>
              </div>
            )}

            <div className="mt-4 rounded-2xl bg-black/20 p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: c.accent }}>Récompense</p>
              <p className="text-sm font-semibold">{c.finalLibelle ?? "Cadeau de fidélité"}</p>
              {c.ready ? (
                <p className="mt-1 text-xs font-bold" style={{ color: c.accent }}>🎁 Récompense prête ! Montrez votre QR au comptoir.</p>
              ) : (
                <p className="mt-1 text-xs text-white/70">{c.restLabel}</p>
              )}
            </div>
            {c.description && <p className="mt-2 text-xs italic text-white/75">{c.description}</p>}
          </div>

          <div className="flex flex-col gap-4 p-5">
            <div className="grid gap-2 sm:grid-cols-3">
              <button type="button" onClick={() => setQrFor(c)} className="min-h-[48px] rounded-full px-4 py-2.5 text-sm font-bold text-anthracite shadow-md" style={{ background: c.accent }}>
                📱 Afficher mon QR
              </button>
              <a href={c.whatsappLink} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-vert px-4 py-2.5 text-sm font-bold text-creme">
                Écrire sur WhatsApp
              </a>
              <a href={`/c/${c.slug}`} className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-anthracite/15 px-4 py-2.5 text-sm font-semibold text-anthracite/70">
                Voir le commerce
              </a>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-creme p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-anthracite/50">Parrainage</p>
                <p className="mt-1 text-sm text-anthracite/75">Invitez un ami : 1 tampon bonus pour vous deux.</p>
                <div className="mt-2 flex items-center gap-2">
                  <input readOnly value={c.referralUrl} className="min-w-0 flex-1 truncate rounded-lg bg-white px-2.5 py-1.5 text-xs text-anthracite/70" aria-label="Mon lien de parrainage" />
                  <button type="button" onClick={() => copyLink(c.membershipId, c.referralUrl)} className="shrink-0 rounded-full bg-vert px-3 py-1.5 text-xs font-bold text-creme">
                    {copied === c.membershipId ? "✓ Copié" : "Copier"}
                  </button>
                </div>
                <p className="mt-1 text-[11px] text-anthracite/45">{c.parrainages} ami(s) parrainé(s)</p>
              </div>

              <div className="rounded-2xl bg-creme p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-anthracite/50">Roue gagnante</p>
                {c.wheel.available ? (
                  <>
                    {c.wheel.canSpin ? (
                      <button type="button" onClick={() => spin(c.membershipId)} disabled={busy === c.membershipId} className="mt-2 min-h-[44px] w-full rounded-full bg-or px-4 py-2 text-sm font-bold text-anthracite disabled:opacity-60">
                        {busy === c.membershipId ? "La roue tourne…" : "🎡 Tourner la roue"}
                      </button>
                    ) : (
                      <p className="mt-1 text-sm text-anthracite/65">Vous avez déjà joué cette semaine. Prochain tour : {c.wheel.nextSpin ?? "bientôt"}.</p>
                    )}
                    <p className="mt-1.5 text-[11px] text-anthracite/45">Lots : {c.wheel.prizes.join(" · ")}</p>
                    {wheelMsg[c.membershipId] && <p className="mt-2 text-sm font-semibold text-vert">{wheelMsg[c.membershipId]}</p>}
                  </>
                ) : (
                  <p className="mt-1 text-sm text-anthracite/60">La roue n&apos;est pas active chez ce commerce.</p>
                )}
              </div>
            </div>

            {c.offers.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-anthracite/50">Offres pour vous</p>
                <div className="mt-2 flex flex-col gap-2">
                  {c.offers.map((o) => (
                    <div key={o.titre} className="rounded-xl bg-or/10 px-3.5 py-2.5">
                      <p className="text-sm font-semibold text-anthracite">🎉 {o.titre}</p>
                      {o.texte && <p className="text-xs text-anthracite/60">{o.texte}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-anthracite/45">
              <span>{c.visits} passage(s) · dernier {timeAgo(c.lastVisit)}</span>
              {c.consentement ? (
                <button type="button" onClick={() => unsubscribe(c.membershipId)} className="underline hover:text-anthracite/70">Ne plus recevoir de messages</button>
              ) : (
                <span>Messages désactivés (STOP)</span>
              )}
            </div>
          </div>
        </article>
      ))}

      <p className="text-center text-xs text-anthracite/45">
        Ajoutez cette page à votre écran d&apos;accueil pour retrouver vos cartes en un geste.
      </p>

      {qrFor && (
        <QrModal
          membershipId={qrFor.membershipId}
          merchantNom={qrFor.merchantNom}
          fond={qrFor.fond}
          accent={qrFor.accent}
          onClose={() => setQrFor(null)}
        />
      )}
    </div>
  );
}
