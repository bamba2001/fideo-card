"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PLANS, type PlanKey } from "@/lib/plans";
import { dateFr, fcfa } from "@/lib/ui";

type Payment = { id: number; fournisseur: string; reference: string; montant_fcfa: number; statut: string; created_at: string };

type Props = {
  plan: PlanKey;
  subscription: { plan: string; statut: string; prochain_paiement: string | null } | null;
  payments: Payment[];
  simulated: boolean;
  /** Vrai en développement local seulement : simule la confirmation du paiement. */
  autoConfirm: boolean;
};

const FEATURES: Record<PlanKey, string[]> = {
  gratuit: ["1 carte à tampons", "50 clients maximum", "Kit QR à imprimer"],
  starter: ["Clients illimités", "Messages WhatsApp automatiques", "Tableau de bord complet", "Roue gagnante", "Export clients CSV"],
  pro: ["Tout le plan Starter", "Relances automatiques (inactifs, anniversaires)", "Segments de clients", "Employés avec code PIN", "Multi-boutiques", "Assistant vocal et conseiller IA (bientôt)"],
};

export function BillingPanel({ plan, subscription, payments, simulated, autoConfirm }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<PlanKey | null>(null);
  const [fournisseur, setFournisseur] = useState<"wave" | "orange">("wave");
  const [pending, setPending] = useState<{ reference: string; montant: number; instructions: string; plan: PlanKey } | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function initiate() {
    if (!selected) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: selected, fournisseur }),
      });
      const json = await res.json();
      if (!json.ok) { setError(json.error ?? "Erreur."); return; }
      setPending({ reference: json.reference, montant: json.montant, instructions: json.instructions, plan: json.plan });
    } catch {
      setError("Connexion impossible. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  async function confirm() {
    if (!pending) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/payments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference: pending.reference }),
      });
      const json = await res.json();
      if (!json.ok) { setError(json.error ?? "Paiement non confirmé."); return; }
      setMessage(json.message ?? "Paiement confirmé.");
      setPending(null);
      setSelected(null);
      router.refresh();
    } catch {
      setError("Connexion impossible. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  function declarePaid() {
    setMessage("Merci ! Votre paiement est en attente de vérification. Votre plan sera activé dès sa validation par l'équipe Fidéo Card.");
    setPending(null);
    setSelected(null);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-nuit p-5 text-creme">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-or">Votre plan actuel</p>
          <p className="mt-1 text-2xl font-bold">{PLANS[plan].nom} {plan !== "gratuit" && <span className="text-base font-medium text-creme/70">· {fcfa(PLANS[plan].prix)} / mois</span>}</p>
          <p className="mt-1 text-sm text-creme/70">
            {subscription?.prochain_paiement ? `Prochain paiement : ${dateFr(subscription.prochain_paiement)}` : "Sans engagement. Aucun paiement en cours."}
          </p>
        </div>
        <span className="rounded-full bg-or px-4 py-1.5 text-xs font-bold text-anthracite">Paiement par Wave ou Orange Money</span>
      </section>

      {simulated && autoConfirm && (
        <p className="rounded-2xl bg-or/15 px-4 py-3 text-sm text-anthracite ring-1 ring-or/40">
          <strong>Mode démo :</strong> les paiements Wave et Orange Money sont simulés. Pour encaisser réellement, branchez l&apos;API marchand (webhook <code>/api/payments/webhook</code> déjà prêt).
        </p>
      )}
      {!autoConfirm && (
        <p className="rounded-2xl bg-vert/5 px-4 py-3 text-sm text-anthracite/75 ring-1 ring-vert/15">
          Après votre paiement Wave ou Orange Money, l&apos;équipe Fidéo Card vérifie la référence et active votre plan.
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {(Object.keys(PLANS) as PlanKey[]).map((key) => {
          const p = PLANS[key];
          const current = key === plan;
          const active = selected === key;
          return (
            <div key={key} className={`flex flex-col rounded-3xl bg-white p-5 shadow-sm ring-2 transition ${active ? "ring-or" : current ? "ring-vert" : "ring-transparent ring-1 !ring-black/5"}`}>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-anthracite">{p.nom}</h2>
                {current && <span className="rounded-full bg-vert/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-vert">Actuel</span>}
              </div>
              <p className="mt-2 text-2xl font-bold text-anthracite">{p.prix === 0 ? "0 FCFA" : `${fcfa(p.prix)}`}<span className="text-xs font-medium text-anthracite/50"> / mois</span></p>
              <ul className="mt-3 flex flex-1 flex-col gap-1.5 text-sm text-anthracite/70">
                {FEATURES[key].map((f) => <li key={f} className="flex gap-1.5"><span className="text-vert">✓</span>{f}</li>)}
              </ul>
              {key !== "gratuit" && (
                <button
                  type="button"
                  disabled={current || busy}
                  onClick={() => setSelected(key)}
                  className={`mt-4 min-h-[44px] rounded-full px-4 py-2.5 text-sm font-bold transition ${current ? "cursor-default bg-creme text-anthracite/40" : active ? "bg-or text-anthracite" : "bg-vert text-creme hover:bg-vert-fonce"}`}
                >
                  {current ? "Votre plan" : active ? "Plan sélectionné ✓" : `Choisir ${p.nom}`}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {selected && !pending && (
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <h2 className="font-bold text-anthracite">Payer l&apos;abonnement {PLANS[selected].nom} — {fcfa(PLANS[selected].prix)}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => setFournisseur("wave")} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${fournisseur === "wave" ? "bg-vert text-creme" : "bg-creme text-anthracite/65"}`}>🌊 Wave</button>
            <button type="button" onClick={() => setFournisseur("orange")} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${fournisseur === "orange" ? "bg-orange-500 text-white" : "bg-creme text-anthracite/65"}`}>🟠 Orange Money</button>
          </div>
          <button type="button" onClick={initiate} disabled={busy} className="mt-4 min-h-[48px] rounded-full bg-or px-6 py-3 text-sm font-bold text-anthracite shadow-lg shadow-or/30 transition hover:bg-or-clair disabled:opacity-60">
            {busy ? "Préparation du paiement…" : "Continuer vers le paiement"}
          </button>
        </section>
      )}

      {pending && (
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-2 ring-or">
          <h2 className="font-bold text-anthracite">Paiement {fournisseur === "wave" ? "Wave" : "Orange Money"} — {fcfa(pending.montant)}</h2>
          <p className="mt-2 text-sm text-anthracite/70">{pending.instructions}</p>
          <p className="mt-2 rounded-xl bg-creme px-4 py-2.5 text-sm text-anthracite">
            Référence : <strong className="tracking-wide">{pending.reference}</strong>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {autoConfirm ? (
              <button type="button" onClick={confirm} disabled={busy} className="min-h-[46px] rounded-full bg-vert px-5 py-2.5 text-sm font-bold text-creme hover:bg-vert-fonce disabled:opacity-60">
                {busy ? "Vérification…" : "J'ai payé — confirmer"}
              </button>
            ) : (
              <button type="button" onClick={declarePaid} className="min-h-[46px] rounded-full bg-vert px-5 py-2.5 text-sm font-bold text-creme hover:bg-vert-fonce">
                J&apos;ai payé
              </button>
            )}
            <button type="button" onClick={() => setPending(null)} className="min-h-[46px] rounded-full border border-anthracite/15 px-5 py-2.5 text-sm font-semibold text-anthracite/65">
              Annuler
            </button>
          </div>
        </section>
      )}

      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
      {message && <p className="rounded-xl bg-vert/10 px-4 py-3 text-sm font-medium text-vert">{message}</p>}

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <h2 className="font-bold text-anthracite">Historique des paiements</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-anthracite/10 text-xs uppercase tracking-wide text-anthracite/45">
                <th className="py-2 pr-3 font-semibold">Date</th>
                <th className="py-2 pr-3 font-semibold">Référence</th>
                <th className="py-2 pr-3 font-semibold">Moyen</th>
                <th className="py-2 pr-3 font-semibold">Montant</th>
                <th className="py-2 font-semibold">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-anthracite/5">
              {payments.length === 0 && <tr><td colSpan={5} className="py-4 text-anthracite/50">Aucun paiement pour le moment.</td></tr>}
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="py-2 pr-3 text-anthracite/60">{dateFr(p.created_at)}</td>
                  <td className="py-2 pr-3 font-mono text-xs text-anthracite/70">{p.reference}</td>
                  <td className="py-2 pr-3 capitalize text-anthracite/70">{p.fournisseur === "wave" ? "Wave" : "Orange Money"}</td>
                  <td className="py-2 pr-3 font-semibold text-anthracite">{fcfa(p.montant_fcfa)}</td>
                  <td className="py-2">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${p.statut === "paye" ? "bg-vert/10 text-vert" : "bg-or/25 text-anthracite"}`}>{p.statut === "paye" ? "Payé" : "En attente"}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-anthracite/50">Les reçus téléchargeables et la facturation automatique seront ajoutés avec l&apos;API marchand.</p>
      </section>
    </div>
  );
}
