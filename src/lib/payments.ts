import { now, run } from "./db";
import type { PlanKey } from "./plans";

/**
 * Marque un paiement comme payé et active le plan du commerce pendant 30 jours.
 * Utilisé uniquement par le webhook signé et la validation manuelle de l'admin.
 */
export async function markPaymentPaid(payment: { id: number; merchant_id: number }, plan: PlanKey): Promise<string> {
  const next = new Date(Date.now() + 30 * 86400000).toISOString();
  await run("UPDATE payments SET statut = 'paye' WHERE id = ?", payment.id);
  await run("UPDATE merchants SET plan = ? WHERE id = ?", plan, payment.merchant_id);
  await run(
    `INSERT INTO subscriptions (merchant_id, plan, statut, periode, prochain_paiement, created_at)
     VALUES (?, ?, 'actif', 'mensuel', ?, ?)
     ON CONFLICT(merchant_id) DO UPDATE SET plan = excluded.plan, statut = 'actif', prochain_paiement = excluded.prochain_paiement`,
    payment.merchant_id, plan, next, now(),
  );
  return next;
}
