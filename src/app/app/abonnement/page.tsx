export const instant = false;

import { redirect } from "next/navigation";
import { getMerchantSession } from "@/lib/auth";
import { all, get } from "@/lib/db";
import { planKeyOf } from "@/lib/plans";
import { BillingPanel } from "@/components/app/BillingPanel";

export const metadata = { title: "Abonnement – Fidéo Card" };

export default async function AbonnementPage() {
  const s = await getMerchantSession();
  if (!s) redirect("/connexion");
  if (s.merchant.statut !== "actif") return null;
  const { merchant } = s;

  const subscription = (await get<{ plan: string; statut: string; prochain_paiement: string | null }>(
    "SELECT plan, statut, prochain_paiement FROM subscriptions WHERE merchant_id = ?", merchant.id,
  )) ?? null;
  const payments = await all<{ id: number; fournisseur: string; reference: string; montant_fcfa: number; statut: string; created_at: string }>(
    "SELECT id, fournisseur, reference, montant_fcfa, statut, created_at FROM payments WHERE merchant_id = ? ORDER BY id DESC LIMIT 20",
    merchant.id,
  );

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-anthracite sm:text-3xl">Abonnement</h1>
        <p className="mt-1 text-sm text-anthracite/60">Des prix simples en FCFA, payés par Wave ou Orange Money, sans carte bancaire.</p>
      </div>
      <BillingPanel
        plan={planKeyOf(merchant.plan)}
        subscription={subscription}
        payments={payments}
        simulated={!process.env.WAVE_MERCHANT_API_KEY && !process.env.ORANGE_MONEY_API_KEY}
        autoConfirm={process.env.NODE_ENV !== "production"}
      />
    </div>
  );
}
