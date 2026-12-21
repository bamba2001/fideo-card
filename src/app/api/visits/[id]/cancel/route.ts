import { readJson, str } from "@/lib/api";
import { audit, getActiveMerchantSession } from "@/lib/auth";
import { get, run, tx } from "@/lib/db";
import { fail, ok } from "@/lib/api";

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const s = await getActiveMerchantSession();
  if (!s.ok) return fail(s.error, s.status);
  const { id } = await ctx.params;
  const visitId = Number(id);
  const visit = await get<{ id: number; membership_id: number; valeur: number; montant: number; statut: string; created_at: string }>(
    `SELECT v.id, v.membership_id, v.valeur, v.montant, v.statut, v.created_at
     FROM visits v JOIN memberships m ON m.id = v.membership_id
     WHERE v.id = ? AND m.merchant_id = ?`,
    visitId, s.merchant.id,
  );
  if (!visit) return fail("Passage introuvable.", 404);
  if (visit.statut === "cancelled") return fail("Ce passage est déjà annulé.", 409);
  const age = Date.now() - new Date(visit.created_at).getTime();
  if (age > 10 * 60 * 1000) return fail("Annulation impossible : plus de 10 minutes se sont écoulées.", 403);

  const body = await readJson(req);
  const motif = str(body.motif, 120) || "Erreur de saisie";
  const solde = await tx(async () => {
    await run("UPDATE visits SET statut = 'cancelled', motif_annulation = ? WHERE id = ?", motif, visitId);
    const m = (await get<{ solde: number }>("SELECT solde FROM memberships WHERE id = ?", visit.membership_id))!;
    const next = Math.max(0, m.solde - visit.valeur);
    await run("UPDATE memberships SET solde = ? WHERE id = ?", next, visit.membership_id);
    return next;
  });
  await audit(s.merchant.id, s.user.nom, "annulation_passage", "visit", { visitId, motif });
  return ok({ solde });
}
