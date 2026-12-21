export const instant = false;

import { redirect } from "next/navigation";
import { getMerchantSession } from "@/lib/auth";
import { all } from "@/lib/db";
import { getProgramBundle } from "@/lib/queries";
import { planOf } from "@/lib/plans";
import { CardEditor } from "@/components/app/CardEditor";
import { OffersManager } from "@/components/app/OffersManager";

export const metadata = { title: "Ma carte – Fidéo Card" };

export default async function CartePage() {
  const s = await getMerchantSession();
  if (!s) redirect("/connexion");
  if (s.merchant.statut !== "actif") return null;
  const { merchant } = s;
  const bundle = await getProgramBundle(merchant.id);
  if (!bundle.program) return <p className="text-anthracite/60">Aucune carte. Contactez le support.</p>;
  const offers = await all<{ id: number; titre: string; texte: string }>("SELECT id, titre, texte FROM offers WHERE merchant_id = ? AND actif = 1 ORDER BY id DESC", merchant.id);
  const prizes = await all<{ id: number; libelle: string; probabilite: number; stock: number | null }>("SELECT id, libelle, probabilite, stock FROM wheel_prizes WHERE merchant_id = ? ORDER BY probabilite DESC", merchant.id);
  const plan = planOf(merchant.plan);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-anthracite sm:text-3xl">Ma carte de fidélité</h1>
        <p className="mt-1 text-sm text-anthracite/60">
          Modifiez votre carte et voyez le résultat en direct. Les changements s&apos;appliquent tout de suite aux clients.
        </p>
      </div>

      <CardEditor
        merchantNom={merchant.nom}
        initial={{
          type: bundle.type === "points" ? "points" : "stamps",
          tampons: bundle.params.tampons,
          trancheFcfa: bundle.params.trancheFcfa,
          pointsParTranche: bundle.params.pointsParTranche,
          plafondJour: bundle.params.plafondJour,
          description: bundle.program.description,
          conditions: bundle.program.conditions,
          date_expiration: bundle.program.date_expiration,
          fond: bundle.design.fond ?? merchant.couleur_primaire,
          accent: bundle.design.accent ?? merchant.couleur_secondaire,
          rewards: bundle.rewards.map((r) => ({ seuil: r.seuil, libelle: r.libelle, type: r.type, expiration_jours: r.expiration_jours })),
        }}
      />

      <OffersManager offers={offers} />

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <h2 className="font-bold text-anthracite">Roue gagnante</h2>
        {!plan.roue ? (
          <p className="mt-1 text-sm text-anthracite/60">
            La roue gagnante est disponible avec les plans Starter et Pro.{" "}
            <a href="/app/abonnement" className="font-semibold text-vert underline underline-offset-2">Voir les plans</a>
          </p>
        ) : prizes.length === 0 ? (
          <p className="mt-1 text-sm text-anthracite/60">Aucun lot configuré pour le moment.</p>
        ) : (
          <>
            <p className="mt-1 text-xs text-anthracite/55">Vos clients peuvent tourner la roue une fois par semaine depuis « Mes cartes ».</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {prizes.map((p) => (
                <div key={p.id} className="rounded-xl bg-creme p-3 text-sm">
                  <p className="font-semibold text-anthracite">🎁 {p.libelle}</p>
                  <p className="text-xs text-anthracite/55">{p.probabilite} % de chance · stock {p.stock ?? "∞"}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
