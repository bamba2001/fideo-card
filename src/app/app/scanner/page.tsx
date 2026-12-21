export const instant = false;

import { redirect } from "next/navigation";
import { getMerchantSession } from "@/lib/auth";
import { all, get } from "@/lib/db";
import { getProgramBundle } from "@/lib/queries";
import { Scanner } from "@/components/app/Scanner";

export const metadata = { title: "Scanner – Fidéo Card" };

export default async function ScannerPage() {
  const s = await getMerchantSession();
  if (!s) redirect("/connexion");
  if (s.merchant.statut !== "actif") return null;
  const bundle = await getProgramBundle(s.merchant.id);
  if (!bundle.program) {
    return <p className="text-anthracite/60">Aucune carte active. Créez votre carte dans l&apos;onglet « Ma carte ».</p>;
  }
  const recent = await all<{ id: number; prenom: string; valeur: number; montant: number; statut: string; motif: string | null; created_at: string }>(
    `SELECT v.id, c.prenom, v.valeur, v.montant, v.statut, v.motif_annulation AS motif, v.created_at
     FROM visits v JOIN memberships m ON m.id = v.membership_id JOIN customers c ON c.id = m.customer_id
     WHERE m.merchant_id = ? ORDER BY v.id DESC LIMIT 12`,
    s.merchant.id,
  );
  const storeCount = (await get<{ c: number }>("SELECT COUNT(*) AS c FROM stores WHERE merchant_id = ?", s.merchant.id))?.c ?? 0;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-anthracite sm:text-3xl">Valider un passage</h1>
        <p className="mt-1 text-sm text-anthracite/60">
          Saisissez le numéro du client ou scannez sa carte. Le tampon est ajouté et le client est prévenu sur WhatsApp en 3 secondes.
        </p>
      </div>
      <Scanner
        type={bundle.type}
        rewards={bundle.rewards.map((r) => ({ id: r.id, seuil: r.seuil, libelle: r.libelle, type: r.type }))}
        params={{
          trancheFcfa: bundle.params.trancheFcfa,
          pointsParTranche: bundle.params.pointsParTranche,
          plafondJour: bundle.params.plafondJour,
          tampons: bundle.params.tampons,
        }}
        recent={recent}
      />
      {storeCount > 1 && (
        <p className="text-xs text-anthracite/50">Multi-boutiques : les passages sont enregistrés sur la boutique principale.</p>
      )}
    </div>
  );
}
