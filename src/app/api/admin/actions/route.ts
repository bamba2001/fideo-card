import { fail, int, ok, readJson, str } from "@/lib/api";
import { audit, getSession } from "@/lib/auth";
import { get, run } from "@/lib/db";
import { markPaymentPaid } from "@/lib/payments";
import { planKeyOf, PLANS } from "@/lib/plans";

export async function POST(req: Request) {
  const s = await getSession();
  if (!s || s.role !== "admin") return fail("Accès administrateur requis.", 401);
  const body = await readJson(req);
  const action = str(body.action, 30);

  if (action === "merchant-update") {
    const id = int(body.id, 0);
    const merchant = await get<{ id: number; plan: string; statut: string }>("SELECT id, plan, statut FROM merchants WHERE id = ?", id);
    if (!merchant) return fail("Commerce introuvable.", 404);
    const statut = ["actif", "suspendu"].includes(str(body.statut, 20)) ? str(body.statut, 20) : merchant.statut;
    const plan = body.plan ? planKeyOf(str(body.plan, 10)) : merchant.plan;
    await run("UPDATE merchants SET statut = ?, plan = ? WHERE id = ?", statut, plan, id);
    await run("UPDATE subscriptions SET plan = ?, statut = ? WHERE merchant_id = ?", plan, statut === "actif" ? "actif" : "suspendu", id);
    await audit(null, `admin:${s.uid}`, "moderation_commerce", "merchant", { id, statut, plan });
    return ok({ message: `${merchant.id} mis à jour : ${statut}, plan ${PLANS[planKeyOf(plan)].nom}.` });
  }

  if (action === "preinscription-statut") {
    const id = int(body.id, 0);
    const statut = str(body.statut, 20);
    if (!["nouveau", "contacte", "inscrit", "refuse"].includes(statut)) return fail("Statut invalide.", 422);
    const r = await run("UPDATE preinscriptions SET statut = ? WHERE id = ?", statut, id);
    if (r.changes === 0) return fail("Pré-inscription introuvable.", 404);
    return ok({ message: "Statut mis à jour." });
  }

  if (action === "payment-confirm") {
    const id = int(body.id, 0);
    const payment = await get<{ id: number; merchant_id: number; statut: string; plan: string; reference: string; montant_fcfa: number }>(
      "SELECT id, merchant_id, statut, plan, reference, montant_fcfa FROM payments WHERE id = ?", id,
    );
    if (!payment) return fail("Paiement introuvable.", 404);
    if (payment.statut === "paye") return fail("Ce paiement est déjà confirmé.", 409);
    const plan = planKeyOf(payment.plan);
    if (plan === "gratuit") return fail("Paiement sans plan payant.", 422);
    await markPaymentPaid({ id: payment.id, merchant_id: payment.merchant_id }, plan);
    await audit(null, `admin:${s.uid}`, "paiement_confirme", "payment", {
      id: payment.id, reference: payment.reference, merchantId: payment.merchant_id, plan, montant: payment.montant_fcfa,
    });
    return ok({ message: `Paiement ${payment.reference} confirmé : plan ${PLANS[plan].nom} activé.` });
  }

  return fail("Action inconnue.", 404);
}
