import { fail, int, ok, readJson, str } from "@/lib/api";
import { audit, getActiveMerchantSession, normalizePhone, type Customer, type MembershipRow, type Program, type RewardRow, type VisitRow } from "@/lib/auth";
import { all, get, now, run, tx } from "@/lib/db";
import { computeGain, finalThreshold, remaining, resolveParams, rewardReady, tierFor } from "@/lib/loyalty";
import { msgPassage, msgRecompensePrete, sendMessage } from "@/lib/messaging";
import { verifyQrToken } from "@/lib/qr";

export async function POST(req: Request) {
  const s = await getActiveMerchantSession();
  if (!s.ok) return fail(s.error, s.status);
  const { merchant, user } = s;
  if (merchant.statut !== "actif") return fail("Ce commerce est suspendu.", 403);

  const body = await readJson(req);
  const program = await get<Program>("SELECT * FROM programs WHERE merchant_id = ? ORDER BY id DESC LIMIT 1", merchant.id);
  if (!program || !program.actif) return fail("Aucune carte de fidélité active.", 404);

  const membershipId = int(body.membership_id, 0);
  let membership: MembershipRow | undefined;
  if (body.qr_token) {
    const decoded = verifyQrToken(str(body.qr_token, 80));
    if (!decoded) return fail("QR code expiré. Demandez au client d'afficher un nouveau code.", 422);
    membership = await get<MembershipRow>("SELECT * FROM memberships WHERE id = ? AND merchant_id = ?", decoded.membershipId, merchant.id);
  } else if (membershipId) {
    membership = await get<MembershipRow>("SELECT * FROM memberships WHERE id = ? AND merchant_id = ?", membershipId, merchant.id);
  } else {
    const phone = normalizePhone(body.telephone);
    if (!phone) return fail("Entrez un numéro de téléphone valide ou scannez la carte du client.");
    membership = await get<MembershipRow>(
      `SELECT m.* FROM memberships m JOIN customers c ON c.id = m.customer_id
       WHERE c.telephone = ? AND m.merchant_id = ? AND m.program_id = ?`,
      phone, merchant.id, program.id,
    );
  }
  if (!membership) return fail("Client introuvable. Vérifiez le numéro ou faites-le inscrire.", 404);
  const customer = (await get<Customer>("SELECT * FROM customers WHERE id = ?", membership.customer_id))!;
  const rewards = await all<RewardRow>("SELECT * FROM rewards WHERE program_id = ? ORDER BY seuil ASC", program.id);
  const params = resolveParams(JSON.parse(program.params_json || "{}"));
  const key = str(body.idempotency_key, 80);

  if (key) {
    const dup = await get<VisitRow>("SELECT * FROM visits WHERE idempotency_key = ? AND membership_id = ?", key, membership.id);
    if (dup) return ok({ duplicate: true, visitId: dup.id, solde: membership.solde, client: customer.prenom, unite: program.type === "stamps" ? "tampons" : "points" });
  }

  if (rewardReady(membership.solde, rewards)) {
    return fail("La récompense de ce client est prête. Utilisez-la avant d'ajouter un passage.", 409);
  }

  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);
  const today = await get<{ c: number }>(
    "SELECT COUNT(*) AS c FROM visits WHERE membership_id = ? AND statut = 'valid' AND created_at >= ?",
    membership.id, dayStart.toISOString(),
  );
  if ((today?.c ?? 0) >= params.plafondJour) {
    return fail(`Plafond de ${params.plafondJour} passage(s) par jour atteint pour ce client.`, 429);
  }

  const montant = Math.max(0, int(body.montant, 0));
  const gain = computeGain(program.type, JSON.parse(program.params_json || "{}"), montant);
  if (gain <= 0) {
    return fail(`Pour gagner des points, saisissez un montant d'au moins ${params.trancheFcfa} FCFA.`, 422);
  }

  const store =
    int(body.store_id, 0) ||
    (await get<{ id: number }>("SELECT id FROM stores WHERE merchant_id = ? ORDER BY id LIMIT 1", merchant.id))?.id ||
    null;
  const newSolde = membership.solde + gain;
  const total = ((await get<{ t: number }>("SELECT COALESCE(SUM(valeur), 0) AS t FROM visits WHERE membership_id = ? AND statut = 'valid'", membership.id))?.t ?? 0) + gain;
  const niveau = tierFor(total);

  const visitId = await tx(async () => {
    const vid = (await run(
      `INSERT INTO visits (membership_id, store_id, staff_id, montant, valeur, statut, idempotency_key, note, created_at)
       VALUES (?, ?, ?, ?, ?, 'valid', ?, ?, ?)`,
      membership.id, store, user.id, montant, gain, key || null, str(body.note, 120), now(),
    )).lastInsertRowid;
    await run("UPDATE memberships SET solde = ?, niveau = ? WHERE id = ?", newSolde, niveau, membership.id);
    return vid;
  });

  const ready = rewardReady(newSolde, rewards);
  const seuil = finalThreshold(rewards);
  const libelle = rewards.find((r) => r.type === "final")?.libelle ?? "votre récompense";
  const reste = remaining(newSolde, rewards, program.type, JSON.parse(program.params_json || "{}"));
  const message = ready
    ? msgRecompensePrete(customer.prenom, libelle, merchant.nom)
    : program.type === "stamps"
      ? msgPassage(merchant.nom, reste, libelle)
      : `+${gain} points chez ${merchant.nom} ! Plus que ${reste} points avant ${libelle}.`;

  await sendMessage({
    to: customer.telephone, body: message, merchantId: merchant.id, customerId: customer.id,
    modele: ready ? "recompense_prete" : "passage",
  });
  await audit(merchant.id, user.nom, "validation_passage", "visit", { visitId, membershipId: membership.id, gain, montant });

  return ok({
    visitId, membershipId: membership.id, client: customer.prenom, gain, solde: newSolde, niveau, rewardReady: ready, reste, seuil,
    unite: program.type === "stamps" ? "tampons" : "points", message,
  });
}
