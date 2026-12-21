import { createHmac, timingSafeEqual } from "node:crypto";
import { fail, ok, str } from "@/lib/api";
import { audit } from "@/lib/auth";
import { get } from "@/lib/db";
import { markPaymentPaid } from "@/lib/payments";
import { PLANS, planKeyOf } from "@/lib/plans";

/**
 * Webhook fournisseur de paiement (Wave / Orange Money).
 * Refusé si PAYMENT_WEBHOOK_SECRET n'est pas configuré.
 * Signature attendue : en-tête `x-webhook-signature` = HMAC-SHA256 hexadécimal du corps brut.
 */
export async function POST(req: Request) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret) return fail("Webhook non configuré.", 503);

  const raw = await req.text();
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  const provided = (req.headers.get("x-webhook-signature") ?? "").replace(/^sha256=/i, "").toLowerCase();
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return fail("Signature invalide.", 401);

  let body: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) body = parsed as Record<string, unknown>;
  } catch {
    return fail("Corps invalide.", 400);
  }

  const reference = str(body.reference, 60);
  const statut = str(body.statut, 20);
  const payment = await get<{ id: number; merchant_id: number; statut: string; plan: string; montant_fcfa: number; reference: string }>(
    "SELECT id, merchant_id, statut, plan, montant_fcfa, reference FROM payments WHERE reference = ?", reference,
  );
  if (!payment) return fail("Paiement introuvable.", 404);
  if (statut !== "paye" || payment.statut === "paye") return ok({ ignored: true });

  // Le plan et le montant viennent de la base, jamais du corps de la requête.
  const plan = planKeyOf(payment.plan);
  if (plan === "gratuit") return fail("Paiement sans plan payant.", 422);
  if (payment.montant_fcfa !== PLANS[plan].prix) return fail("Montant du paiement incohérent.", 422);
  if (body.montant_fcfa !== undefined && Number(body.montant_fcfa) !== payment.montant_fcfa) {
    return fail("Montant reçu différent du paiement attendu.", 422);
  }

  await markPaymentPaid({ id: payment.id, merchant_id: payment.merchant_id }, plan);
  await audit(payment.merchant_id, "webhook:paiement", "paiement_confirme", "payment", {
    reference: payment.reference, plan, montant: payment.montant_fcfa,
  });
  return ok();
}
