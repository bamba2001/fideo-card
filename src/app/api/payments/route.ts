import { fail, ok, readJson, str } from "@/lib/api";
import { audit, getMerchantSession } from "@/lib/auth";
import { get, now, run } from "@/lib/db";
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
    "INSERT INTO payments (merchant_id, fournisseur, reference, montant_fcfa, statut, created_at) VALUES (?, ?, ?, ?, 'en_attente', ?)",
    s.merchant.id, fournisseur, reference, montant, now(),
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

/** Confirmation du paiement (simule le retour du fournisseur Wave / Orange Money). */
export async function PATCH(req: Request) {
  const s = await getMerchantSession();
  if (!s) return fail("Connectez-vous d'abord.", 401);
  if (s.session.role === "merchant" && s.session.staffRole !== "owner") return fail("Seul le propriétaire gère l'abonnement.", 403);
  const body = await readJson(req);
  const reference = str(body.reference, 60);
  const payment = await get<{ id: number; montant_fcfa: number; statut: string }>(
    "SELECT * FROM payments WHERE reference = ? AND merchant_id = ?", reference, s.merchant.id,
  );
  if (!payment) return fail("Paiement introuvable.", 404);
  if (payment.statut === "paye") return ok({ message: "Paiement déjà confirmé." });

  const plan = planKeyOf(str(body.plan, 10));
  const next = new Date(Date.now() + 30 * 86400000).toISOString();
  await run("UPDATE payments SET statut = 'paye' WHERE id = ?", payment.id);
  await run("UPDATE merchants SET plan = ? WHERE id = ?", plan, s.merchant.id);
  await run(
    `INSERT INTO subscriptions (merchant_id, plan, statut, periode, prochain_paiement, created_at)
     VALUES (?, ?, 'actif', 'mensuel', ?, ?)
     ON CONFLICT(merchant_id) DO UPDATE SET plan = excluded.plan, statut = 'actif', prochain_paiement = excluded.prochain_paiement`,
    s.merchant.id, plan, next, now(),
  );
  await audit(s.merchant.id, s.user.nom, "abonnement_active", "payment", { reference, plan });
  return ok({ plan, message: `Abonnement ${PLANS[plan as PlanKey].nom} activé.` });
}
