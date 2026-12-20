"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type RewardDraft = { seuil: number; libelle: string; type: "final" | "intermediaire"; expiration_jours: number | null };

type Props = {
  merchantNom: string;
  initial: {
    type: "stamps" | "points";
    tampons: number;
    trancheFcfa: number;
    pointsParTranche: number;
    plafondJour: number;
    description: string;
    conditions: string;
    date_expiration: string | null;
    fond: string;
    accent: string;
    rewards: RewardDraft[];
  };
};

function darken(hex: string, amount = 0.35): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  const r = Math.round(((n >> 16) & 255) * (1 - amount));
  const g = Math.round(((n >> 8) & 255) * (1 - amount));
  const b = Math.round((n & 255) * (1 - amount));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

const inputClass =
  "w-full rounded-xl border border-anthracite/15 bg-creme px-3.5 py-2.5 text-sm text-anthracite outline-none focus:border-vert focus:ring-4 focus:ring-vert/15";

export function CardEditor({ merchantNom, initial }: Props) {
  const router = useRouter();
  const [type, setType] = useState<"stamps" | "points">(initial.type);
  const [tampons, setTampons] = useState(initial.tampons);
  const [trancheFcfa, setTrancheFcfa] = useState(initial.trancheFcfa);
  const [pointsParTranche, setPointsParTranche] = useState(initial.pointsParTranche);
  const [plafondJour, setPlafondJour] = useState(initial.plafondJour);
  const [description, setDescription] = useState(initial.description);
  const [conditions, setConditions] = useState(initial.conditions);
  const [dateExp, setDateExp] = useState(initial.date_expiration ?? "");
  const [fond, setFond] = useState(initial.fond);
  const [accent, setAccent] = useState(initial.accent);
  const [rewards, setRewards] = useState<RewardDraft[]>(initial.rewards);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const finalReward = rewards.find((r) => r.type === "final");
  const seuilFinal = finalReward?.seuil ?? (type === "stamps" ? tampons : 100);
  const unit = type === "stamps" ? "tampons" : "points";
  const previewSolde = type === "stamps" ? Math.min(tampons, Math.max(1, Math.round(tampons * 0.6))) : Math.round(seuilFinal * 0.6);

  function updateReward(i: number, patch: Partial<RewardDraft>) {
    setRewards((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  }
  function addReward() {
    if (rewards.length >= 4) return;
    setRewards((prev) => [...prev, { seuil: type === "stamps" ? Math.max(1, Math.round(tampons / 2)) : 100, libelle: "", type: "intermediaire", expiration_jours: null }]);
  }
  function removeReward(i: number) {
    setRewards((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/programs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          params: type === "stamps" ? { tampons, plafondJour } : { trancheFcfa, pointsParTranche, plafondJour },
          rewards,
          description,
          conditions,
          date_expiration: dateExp || null,
          fond,
          accent,
        }),
      });
      const json = await res.json();
      if (!json.ok) { setError(json.error ?? "Enregistrement impossible."); return; }
      setMessage("Carte enregistrée. Vos clients voient la nouvelle version tout de suite.");
      router.refresh();
    } catch {
      setError("Connexion impossible. Réessayez.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="grid gap-5 lg:grid-cols-5">
      <div className="flex flex-col gap-5 lg:col-span-3">
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <h2 className="font-bold text-anthracite">Type de carte</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {([
              { id: "stamps", title: "Carte à tampons", desc: "1 tampon par passage, récompense à la fin." },
              { id: "points", title: "Carte à points", desc: "Des points selon le montant dépensé." },
            ] as const).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t.id)}
                className={`rounded-2xl border-2 p-4 text-left transition ${type === t.id ? "border-vert bg-vert/5" : "border-anthracite/10 hover:border-vert/40"}`}
              >
                <p className="font-bold text-anthracite">{t.title}</p>
                <p className="mt-0.5 text-xs text-anthracite/60">{t.desc}</p>
              </button>
            ))}
          </div>

          {type === "stamps" ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
                Nombre de cases
                <input type="number" min={1} max={30} value={tampons} onChange={(e) => setTampons(Math.max(1, Math.min(30, Number(e.target.value) || 1)))} className={inputClass} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
                Plafond de passages par jour
                <input type="number" min={1} max={10} value={plafondJour} onChange={(e) => setPlafondJour(Math.max(1, Math.min(10, Number(e.target.value) || 1)))} className={inputClass} />
              </label>
            </div>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
                1 point par tranche de (FCFA)
                <input type="number" min={50} step={50} value={trancheFcfa} onChange={(e) => setTrancheFcfa(Math.max(50, Number(e.target.value) || 50))} className={inputClass} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
                Points par tranche
                <input type="number" min={1} max={100} value={pointsParTranche} onChange={(e) => setPointsParTranche(Math.max(1, Number(e.target.value) || 1))} className={inputClass} />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
                Plafond par jour
                <input type="number" min={1} max={10} value={plafondJour} onChange={(e) => setPlafondJour(Math.max(1, Math.min(10, Number(e.target.value) || 1)))} className={inputClass} />
              </label>
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-anthracite">Récompenses</h2>
            <button type="button" onClick={addReward} disabled={rewards.length >= 4} className="rounded-full border border-vert/30 px-3 py-1.5 text-xs font-semibold text-vert disabled:opacity-40">
              + Récompense intermédiaire
            </button>
          </div>
          <p className="mt-1 text-xs text-anthracite/55">Une récompense finale est obligatoire. Vous pouvez ajouter jusqu&apos;à 3 récompenses intermédiaires.</p>
          <div className="mt-3 flex flex-col gap-3">
            {rewards.map((r, i) => (
              <div key={i} className="grid gap-2 rounded-2xl bg-creme p-3 sm:grid-cols-12 sm:items-end">
                <label className="flex flex-col gap-1 text-xs font-medium text-anthracite/70 sm:col-span-5">
                  Libellé
                  <input value={r.libelle} onChange={(e) => updateReward(i, { libelle: e.target.value })} required minLength={2} maxLength={80} placeholder="Ex. La 11e coiffure offerte" className={inputClass} />
                </label>
                <label className="flex flex-col gap-1 text-xs font-medium text-anthracite/70 sm:col-span-2">
                  Seuil ({unit})
                  <input type="number" min={1} value={r.seuil} onChange={(e) => updateReward(i, { seuil: Math.max(1, Number(e.target.value) || 1) })} required className={inputClass} />
                </label>
                <label className="flex flex-col gap-1 text-xs font-medium text-anthracite/70 sm:col-span-3">
                  Type
                  <select value={r.type} onChange={(e) => updateReward(i, { type: e.target.value === "final" ? "final" : "intermediaire" })} className={inputClass}>
                    <option value="final">Finale</option>
                    <option value="intermediaire">Intermédiaire</option>
                  </select>
                </label>
                <button type="button" onClick={() => removeReward(i)} disabled={rewards.length <= 1} className="rounded-xl px-2 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-30 sm:col-span-2">
                  Retirer
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <h2 className="font-bold text-anthracite">Personnalisation</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite sm:col-span-2">
              Texte d&apos;accueil (visible sur la carte)
              <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={200} placeholder="Ex. Merci de votre fidélité !" className={inputClass} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite sm:col-span-2">
              Conditions
              <input value={conditions} onChange={(e) => setConditions(e.target.value)} maxLength={300} placeholder="Ex. Valable du lundi au samedi." className={inputClass} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
              Date d&apos;expiration (optionnel)
              <input type="date" value={dateExp} onChange={(e) => setDateExp(e.target.value)} className={inputClass} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
                Couleur principale
                <input type="color" value={fond} onChange={(e) => setFond(e.target.value)} className="h-11 w-full cursor-pointer rounded-xl border border-anthracite/15 bg-creme p-1" />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
                Couleur d&apos;accent
                <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="h-11 w-full cursor-pointer rounded-xl border border-anthracite/15 bg-creme p-1" />
              </label>
            </div>
          </div>
        </section>

        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
        {message && <p className="rounded-xl bg-vert/10 px-4 py-3 text-sm font-medium text-vert">{message}</p>}
        <button type="submit" disabled={saving} className="min-h-[52px] rounded-full bg-or px-6 py-3 text-base font-bold text-anthracite shadow-lg shadow-or/30 transition hover:bg-or-clair disabled:opacity-60">
          {saving ? "Enregistrement…" : "Enregistrer ma carte"}
        </button>
      </div>

      <aside className="lg:col-span-2">
        <div className="sticky top-32">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-anthracite/50">Aperçu en direct</p>
          <div className="rounded-3xl p-5 text-creme shadow-xl" style={{ background: `linear-gradient(135deg, ${fond}, ${darken(fond)})` }}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em]" style={{ color: accent }}>{merchantNom}</p>
                <p className="mt-1 text-xl font-bold leading-tight">
                  {previewSolde} / {type === "stamps" ? tampons : seuilFinal} {unit}
                </p>
              </div>
              <span className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase text-anthracite" style={{ background: accent }}>Or</span>
            </div>

            {type === "stamps" ? (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {Array.from({ length: Math.min(tampons, 30) }).map((_, i) => (
                  <span
                    key={i}
                    className="flex h-7 w-7 items-center justify-center rounded-full border-2 text-[10px] font-bold"
                    style={i < previewSolde ? { background: accent, borderColor: accent, color: "#1E2A26" } : { borderColor: "rgba(255,255,255,0.35)", color: "rgba(255,255,255,0.5)" }}
                  >
                    {i < previewSolde ? "✓" : "+1"}
                  </span>
                ))}
              </div>
            ) : (
              <div className="mt-4">
                <div className="h-2.5 overflow-hidden rounded-full bg-white/20">
                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, (previewSolde / Math.max(1, seuilFinal)) * 100)}%`, background: accent }} />
                </div>
                <p className="mt-1.5 text-xs text-white/70">{previewSolde} points · {Math.max(0, seuilFinal - previewSolde)} points avant la récompense</p>
              </div>
            )}

            <div className="mt-4 rounded-2xl bg-black/20 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: accent }}>Récompense</p>
              <p className="text-sm font-semibold">{finalReward?.libelle || "Votre récompense"}</p>
              {rewards.filter((r) => r.type === "intermediaire" && r.libelle).length > 0 && (
                <p className="mt-1 text-xs text-white/70">
                  En chemin : {rewards.filter((r) => r.type === "intermediaire" && r.libelle).map((r) => `${r.libelle} (${r.seuil})`).join(" · ")}
                </p>
              )}
            </div>
            {description && <p className="mt-3 text-xs italic text-white/80">{description}</p>}
            {conditions && <p className="mt-1 text-[10px] text-white/55">{conditions}</p>}
          </div>
          <p className="mt-3 text-xs text-anthracite/50">
            Le QR code et le lien d&apos;inscription ne changent pas quand vous modifiez la carte : pas besoin de réimprimer.
          </p>
        </div>
      </aside>
    </form>
  );
}
