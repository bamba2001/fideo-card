import { fail, ok } from "@/lib/api";
import { audit, getActiveMerchantSession } from "@/lib/auth";
import { get } from "@/lib/db";
import { rewardReady } from "@/lib/loyalty";
import { isRealWhatsApp, msgAnniversaire, msgInactif, msgRecompensePrete, sendMessage } from "@/lib/messaging";
import { planOf } from "@/lib/plans";
import { getProgramBundle, membersOfSegment } from "@/lib/queries";

export async function POST() {
  const s = await getActiveMerchantSession();
  if (!s.ok) return fail(s.error, s.status);
  if (s.session.role === "merchant" && s.session.staffRole !== "owner") return fail("Seul le propriétaire peut lancer les relances.", 403);
  const { merchant } = s;
  const plan = planOf(merchant.plan);
  if (!plan.relances) return fail("Les relances automatiques sont disponibles avec le plan Pro.", 403);

  const bundle = await getProgramBundle(merchant.id);
  const offre = (await get<{ titre: string }>("SELECT titre FROM offers WHERE merchant_id = ? AND actif = 1 ORDER BY id DESC LIMIT 1", merchant.id))?.titre ?? "-10 % sur votre prochaine visite";
  const nowMs = Date.now();
  const since14 = new Date(nowMs - 14 * 86400000).toISOString();
  const since7 = new Date(nowMs - 7 * 86400000).toISOString();
  const yearStart = `${new Date().getFullYear()}-01-01T00:00:00.000Z`;

  const alreadySent = async (customerId: number, modele: string, since: string) =>
    Boolean(await get("SELECT id FROM messages WHERE customer_id = ? AND merchant_id = ? AND modele = ? AND envoye_le >= ? LIMIT 1", customerId, merchant.id, modele, since));

  let relances = 0;
  for (const m of await membersOfSegment(merchant.id, "risque", true)) {
    const customerId = (await get<{ customer_id: number }>("SELECT customer_id FROM memberships WHERE id = ?", m.id))?.customer_id;
    if (!customerId || (await alreadySent(customerId, "relance_inactif", since14))) continue;
    await sendMessage({ to: m.telephone, body: msgInactif(m.prenom, merchant.nom, offre), merchantId: merchant.id, customerId, modele: "relance_inactif" });
    relances++;
  }

  let anniversaires = 0;
  for (const m of await membersOfSegment(merchant.id, "anniversaire", true)) {
    const customerId = (await get<{ customer_id: number }>("SELECT customer_id FROM memberships WHERE id = ?", m.id))?.customer_id;
    if (!customerId || (await alreadySent(customerId, "anniversaire", yearStart))) continue;
    await sendMessage({ to: m.telephone, body: msgAnniversaire(m.prenom, "Un cadeau", merchant.nom), merchantId: merchant.id, customerId, modele: "anniversaire" });
    anniversaires++;
  }

  let recompenses = 0;
  const finalReward = bundle.rewards.find((r) => r.type === "final");
  for (const m of await membersOfSegment(merchant.id, "tous", true)) {
    if (!rewardReady(m.solde, bundle.rewards) || !finalReward) continue;
    const customerId = (await get<{ customer_id: number }>("SELECT customer_id FROM memberships WHERE id = ?", m.id))?.customer_id;
    if (!customerId || (await alreadySent(customerId, "recompense_prete", since7))) continue;
    await sendMessage({ to: m.telephone, body: msgRecompensePrete(m.prenom, finalReward.libelle, merchant.nom), merchantId: merchant.id, customerId, modele: "recompense_prete" });
    recompenses++;
  }

  await audit(merchant.id, s.user.nom, "relances_automatiques", "automations", { relances, anniversaires, recompenses });
  const simulated = !isRealWhatsApp();
  return ok({
    relances, anniversaires, recompenses, simulated,
    message: simulated
      ? `${relances + anniversaires + recompenses} message(s) préparé(s). Mode démo : enregistrés sans envoi réel WhatsApp.`
      : `${relances + anniversaires + recompenses} message(s) envoyé(s).`,
  });
}
