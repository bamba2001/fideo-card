import { fail, ok, readJson, str } from "@/lib/api";
import { get, now, run } from "@/lib/db";
import { planKeyOf } from "@/lib/plans";

/**
 * Webhook fournisseur de paiement (Wave / Orange Money).
 * En production, protéger avec PAYMENT_WEBHOOK_SECRET (en-tête x-webhook-secret).
 */
export async function POST(req: Request) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (secret && req.headers.get("x-webhook-secret") !== secret) return fail("Signature invalide.", 401);
  const body = await readJson(req);
  const reference = str(body.reference, 60);
  const statut = str(body.statut, 20);
  const payment = await get<{ id: number; merchant_id: number; statut: string }>("SELECT * FROM payments WHERE reference = ?", reference);
  if (!payment) return fail("Paiement introuvable.", 404);
  if (statut !== "paye" || payment.statut === "paye") return ok({ ignored: true });

  const plan = planKeyOf(str(body.plan, 10));
  const next = new Date(Date.now() + 30 * 86400000).toISOString();
  await run("UPDATE payments SET statut = 'paye' WHERE id = ?", payment.id);
  await run("UPDATE merchants SET plan = ? WHERE id = ?", plan, payment.merchant_id);
  await run(
    `INSERT INTO subscriptions (merchant_id, plan, statut, periode, prochain_paiement, created_at)
     VALUES (?, ?, 'actif', 'mensuel', ?, ?)
     ON CONFLICT(merchant_id) DO UPDATE SET plan = excluded.plan, statut = 'actif', prochain_paiement = excluded.prochain_paiement`,
    payment.merchant_id, plan, next, now(),
  );
  return ok();
}
