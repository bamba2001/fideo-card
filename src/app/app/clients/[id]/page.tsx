export const instant = false;

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getMerchantSession } from "@/lib/auth";
import { clientDetail, getProgramBundle } from "@/lib/queries";
import { finalThreshold, rewardReady, tierPerk } from "@/lib/loyalty";
import { dateFr, fcfa, phoneFr, waLink } from "@/lib/ui";

export const metadata = { title: "Fiche client – Fidéo Card" };

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const s = await getMerchantSession();
  if (!s) redirect("/connexion");
  if (s.merchant.statut !== "actif") return null;
  const { id } = await params;
  const detail = await clientDetail(s.merchant.id, Number(id));
  if (!detail) notFound();
  const { member } = detail;
  const bundle = await getProgramBundle(s.merchant.id);
  const unit = bundle.type === "stamps" ? "tampons" : "points";
  const seuil = finalThreshold(bundle.rewards);
  const pct = seuil > 0 ? Math.min(100, Math.round((member.solde / seuil) * 100)) : 0;
  const ready = rewardReady(member.solde, bundle.rewards);
  const finalReward = bundle.rewards.find((r) => r.type === "final");

  return (
    <div className="flex flex-col gap-5">
      <Link href="/app/clients" className="text-sm font-semibold text-vert underline underline-offset-2">← Retour aux clients</Link>

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:col-span-1">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-anthracite">{member.prenom}</h1>
              <p className="text-sm text-anthracite/60">{phoneFr(member.telephone)}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${member.niveau === "Or" ? "bg-or/25 text-anthracite" : member.niveau === "Argent" ? "bg-anthracite/10 text-anthracite" : "bg-orange-50 text-orange-800"}`}>
              {member.niveau}
            </span>
          </div>
          <p className="mt-1 text-xs text-anthracite/50">{tierPerk(member.niveau as "Bronze" | "Argent" | "Or")}</p>

          <div className="mt-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-anthracite">{member.solde} / {seuil || "—"} {unit}</span>
              <span className="text-anthracite/55">{pct} %</span>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-creme">
              <div className="h-full rounded-full bg-gradient-to-r from-vert to-or" style={{ width: `${pct}%` }} />
            </div>
            {ready && <p className="mt-2 text-sm font-bold text-vert">🎁 Récompense prête : {finalReward?.libelle}</p>}
            {finalReward && !ready && <p className="mt-1 text-xs text-anthracite/55">Prochaine récompense : {finalReward.libelle}</p>}
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-creme p-3"><dt className="text-xs text-anthracite/50">Passages</dt><dd className="font-bold text-anthracite">{member.visits}</dd></div>
            <div className="rounded-xl bg-creme p-3"><dt className="text-xs text-anthracite/50">Dépensé</dt><dd className="font-bold text-anthracite">{fcfa(member.total_depense)}</dd></div>
            <div className="rounded-xl bg-creme p-3"><dt className="text-xs text-anthracite/50">Inscrit le</dt><dd className="font-bold text-anthracite">{dateFr(member.created_at)}</dd></div>
            <div className="rounded-xl bg-creme p-3"><dt className="text-xs text-anthracite/50">Parrainages</dt><dd className="font-bold text-anthracite">{detail.parrainages}</dd></div>
          </dl>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <a href={waLink(member.telephone, `Bonjour ${member.prenom} ! `)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center rounded-full bg-vert px-4 py-2 text-sm font-bold text-creme hover:bg-vert-fonce">
              Écrire sur WhatsApp
            </a>
            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${member.consentement ? "bg-vert/10 text-vert" : "bg-red-50 text-red-600"}`}>
              {member.consentement ? "Messages acceptés" : "Messages désactivés (STOP)"}
            </span>
          </div>
        </section>

        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:col-span-2">
          <h2 className="font-bold text-anthracite">Historique des passages</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-anthracite/10 text-xs uppercase tracking-wide text-anthracite/45">
                  <th className="py-2 pr-3 font-semibold">Date</th>
                  <th className="py-2 pr-3 font-semibold">Gain</th>
                  <th className="py-2 pr-3 font-semibold">Montant</th>
                  <th className="py-2 pr-3 font-semibold">Par</th>
                  <th className="py-2 font-semibold">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-anthracite/5">
                {detail.visits.length === 0 && (
                  <tr><td colSpan={5} className="py-6 text-center text-anthracite/50">Aucun passage pour le moment.</td></tr>
                )}
                {detail.visits.map((v) => (
                  <tr key={v.id}>
                    <td className="py-2.5 pr-3 text-anthracite/70">{dateFr(v.created_at, true)}</td>
                    <td className="py-2.5 pr-3 font-semibold text-vert">+{v.valeur} {unit}</td>
                    <td className="py-2.5 pr-3 text-anthracite/70">{v.montant > 0 ? fcfa(v.montant) : "—"}</td>
                    <td className="py-2.5 pr-3 text-anthracite/60">{v.staff_nom ?? "—"}</td>
                    <td className="py-2.5">
                      {v.statut === "cancelled" ? (
                        <span className="text-xs font-semibold text-red-600">Annulé{v.motif_annulation ? ` · ${v.motif_annulation}` : ""}</span>
                      ) : v.note === "Bienvenue" ? (
                        <span className="text-xs font-semibold text-vert">Bienvenue</span>
                      ) : (
                        <span className="text-xs font-semibold text-anthracite/55">Validé</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {detail.redemptions.length > 0 && (
            <>
              <h3 className="mt-6 font-bold text-anthracite">Récompenses utilisées</h3>
              <ul className="mt-2 divide-y divide-anthracite/5 text-sm">
                {detail.redemptions.map((r) => (
                  <li key={r.id} className="flex items-center justify-between py-2">
                    <span className="text-anthracite/75">🎁 {r.libelle}</span>
                    <span className="text-xs text-anthracite/50">{dateFr(r.created_at)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
