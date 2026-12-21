import { fail, ok, readJson, str } from "@/lib/api";
import { audit, getMerchantSession } from "@/lib/auth";
import { get, now, run } from "@/lib/db";
import { markPaymentPaid } from "@/lib/payments";
import { PLANS, planKeyOf, type PlanKey } from "@/lib/plans";

export async function POST(req: Request) {
  const s = await getMerchantSession();
  if (!s) return fail("Connectez-vous d'abord.", 401);
  if (s.session.role === "merchant" && s.session.staffRole !== "owner") return fail("Seul le propriétaire gère l'abonnement.", 403);
  const body = await readJson(req);
  const plan = planKeyOf(str(body.plan, 10));
  const fournisseur = body.fournisseur === "orange" ? "orange" : "wave";
  if (plan === "gratuit") return fail("Choisissez le plan Starter ou Pro.", 422);

  const montant = PLANS[plan].prix;
  const reference = `${fournisseur.toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;
  await run(
    "INSERT INTO payments (merchant_id, fournisseur, reference, plan, montant_fcfa, statut, created_at) VALUES (?, ?, ?, ?, ?, 'en_attente', ?)",
    s.merchant.id, fournisseur, reference, plan, montant, now(),
  );
  await audit(s.merchant.id, s.user.nom, "paiement_initie", "payment", { reference, plan, fournisseur, montant });

  return ok({
    reference, montant, plan, fournisseur,
    instructions:
      fournisseur === "wave"
        ? `Ouvrez Wave, envoyez ${montant} FCFA au numéro marchand Fidéo Card et mettez la référence ${reference} en commentaire.`
        : `Composez #144#, choisissez « Paiement marchand », envoyez ${montant} FCFA et mettez la référence ${reference} en commentaire.`,
  });
}

/**
 * En développement uniquement : simule la confirmation du fournisseur.
 * En production, seul l'admin (ou le webhook signé) peut confirmer un paiement.
 */
export async function PATCH(req: Request) {
  if (process.env.NODE_ENV === "production") {
    return fail("Le paiement est vérifié par l'équipe Fidéo Card. Votre plan sera activé dès sa validation.", 403);
  }
  const s = await getMerchantSession();
  if (!s) return fail("Connectez-vous d'abord.", 401);
  if (s.session.role === "merchant" && s.session.staffRole !== "owner") return fail("Seul le propriétaire gère l'abonnement.", 403);
  const body = await readJson(req);
  const reference = str(body.reference, 60);
  const payment = await get<{ id: number; merchant_id: number; montant_fcfa: number; statut: string; plan: string }>(
    "SELECT id, merchant_id, montant_fcfa, statut, plan FROM payments WHERE reference = ? AND merchant_id = ?", reference, s.merchant.id,
  );
  if (!payment) return fail("Paiement introuvable.", 404);
  if (payment.statut === "paye") return ok({ message: "Paiement déjà confirmé." });

  const plan = planKeyOf(payment.plan);
  if (plan === "gratuit") return fail("Paiement sans plan payant.", 422);
  await markPaymentPaid({ id: payment.id, merchant_id: payment.merchant_id }, plan);
  await audit(s.merchant.id, s.user.nom, "abonnement_active", "payment", { reference, plan });
  return ok({ plan, message: `Abonnement ${PLANS[plan as PlanKey].nom} activé.` });
}
