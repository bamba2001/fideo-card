import { all, get } from "./db";
import type { Merchant, MerchantUser } from "./auth";
import { rewardReady, isAtRisk } from "./loyalty";
import { msgAnniversaire, msgInactif, msgRecap, msgRecompensePrete, sendMessage } from "./messaging";
import { planOf } from "./plans";
import { getProgramBundle, listMemberships, membersOfSegment } from "./queries";

export type AutomationCounts = {
  relances: number;
  anniversaires: number;
  recompenses: number;
};

const DAY = 86400000;

async function alreadySent(customerId: number, merchantId: number, modele: string, since: string): Promise<boolean> {
  return Boolean(
    await get(
      "SELECT id FROM messages WHERE customer_id = ? AND merchant_id = ? AND modele = ? AND envoye_le >= ? LIMIT 1",
      customerId, merchantId, modele, since,
    ),
  );
}

/**
 * Relances automatiques d'un commerce : clients inactifs, anniversaires, récompenses prêtes.
 * Le plan doit inclure les relances (Pro). Chaque client n'est relancé qu'une fois par période.
 */
export async function runMerchantAutomations(merchant: Merchant): Promise<AutomationCounts> {
  const counts: AutomationCounts = { relances: 0, anniversaires: 0, recompenses: 0 };

  const offre =
    (await get<{ titre: string }>(
      "SELECT titre FROM offers WHERE merchant_id = ? AND actif = 1 ORDER BY id DESC LIMIT 1",
      merchant.id,
    ))?.titre ?? "-10 % sur votre prochaine visite";

  const nowMs = Date.now();
  const since14 = new Date(nowMs - 14 * DAY).toISOString();
  const since7 = new Date(nowMs - 7 * DAY).toISOString();
  const yearStart = `${new Date().getFullYear()}-01-01T00:00:00.000Z`;

  for (const m of await membersOfSegment(merchant.id, "risque", true)) {
    const customerId = (
      await get<{ customer_id: number }>("SELECT customer_id FROM memberships WHERE id = ?", m.id)
    )?.customer_id;
    if (!customerId || (await alreadySent(customerId, merchant.id, "relance_inactif", since14))) continue;
    await sendMessage({
      to: m.telephone,
      body: msgInactif(m.prenom, merchant.nom, offre),
      merchantId: merchant.id,
      customerId,
      modele: "relance_inactif",
    });
    counts.relances++;
  }

  for (const m of await membersOfSegment(merchant.id, "anniversaire", true)) {
    const customerId = (
      await get<{ customer_id: number }>("SELECT customer_id FROM memberships WHERE id = ?", m.id)
    )?.customer_id;
    if (!customerId || (await alreadySent(customerId, merchant.id, "anniversaire", yearStart))) continue;
    await sendMessage({
      to: m.telephone,
      body: msgAnniversaire(m.prenom, "Un cadeau", merchant.nom),
      merchantId: merchant.id,
      customerId,
      modele: "anniversaire",
    });
    counts.anniversaires++;
  }

  const bundle = await getProgramBundle(merchant.id);
  const finalReward = bundle.rewards.find((r) => r.type === "final");
  if (finalReward) {
    for (const m of await membersOfSegment(merchant.id, "tous", true)) {
      if (!rewardReady(m.solde, bundle.rewards)) continue;
      const customerId = (
        await get<{ customer_id: number }>("SELECT customer_id FROM memberships WHERE id = ?", m.id)
      )?.customer_id;
      if (!customerId || (await alreadySent(customerId, merchant.id, "recompense_prete", since7))) continue;
      await sendMessage({
        to: m.telephone,
        body: msgRecompensePrete(m.prenom, finalReward.libelle, merchant.nom),
        merchantId: merchant.id,
        customerId,
        modele: "recompense_prete",
      });
      counts.recompenses++;
    }
  }

  return counts;
}

/** Relances planifiées pour tous les commerces actifs dont le plan le permet. */
export async function runDailyAutomations(): Promise<{
  merchants: number;
  skipped: number;
  counts: AutomationCounts;
}> {
  const merchants = await all<Merchant>("SELECT * FROM merchants WHERE statut = 'actif' ORDER BY id");
  const counts: AutomationCounts = { relances: 0, anniversaires: 0, recompenses: 0 };
  let skipped = 0;

  for (const merchant of merchants) {
    if (!planOf(merchant.plan).relances) {
      skipped++;
      continue;
    }
    const c = await runMerchantAutomations(merchant);
    counts.relances += c.relances;
    counts.anniversaires += c.anniversaires;
    counts.recompenses += c.recompenses;
  }

  return { merchants: merchants.length, skipped, counts };
}

/** Récapitulatif hebdomadaire envoyé sur WhatsApp au propriétaire de chaque commerce actif. */
export async function runWeeklyRecaps(): Promise<{ merchants: number; sent: number }> {
  const merchants = await all<Merchant>("SELECT * FROM merchants WHERE statut = 'actif' ORDER BY id");
  const since7 = new Date(Date.now() - 7 * DAY).toISOString();
  const since6 = new Date(Date.now() - 6 * DAY).toISOString();
  let sent = 0;

  for (const merchant of merchants) {
    const owner = await get<MerchantUser>(
      "SELECT * FROM merchant_users WHERE merchant_id = ? AND role = 'owner' ORDER BY id LIMIT 1",
      merchant.id,
    );
    if (!owner) continue;

    const already = await get(
      "SELECT id FROM messages WHERE merchant_id = ? AND modele = 'recap_hebdo' AND envoye_le >= ? LIMIT 1",
      merchant.id, since6,
    );
    if (already) continue;

    const passages =
      (
        await get<{ c: number }>(
          `SELECT COUNT(*) AS c FROM visits v JOIN memberships m ON m.id = v.membership_id
           WHERE m.merchant_id = ? AND v.statut = 'valid' AND v.created_at >= ?`,
          merchant.id, since7,
        )
      )?.c ?? 0;

    const nouveaux =
      (
        await get<{ c: number }>(
          "SELECT COUNT(*) AS c FROM memberships WHERE merchant_id = ? AND created_at >= ?",
          merchant.id, since7,
        )
      )?.c ?? 0;

    const members = await listMemberships(merchant.id);
    const aRisque = members.filter((m) => isAtRisk(m.last_visit, merchant.inactive_jours)).length;

    await sendMessage({
      to: owner.telephone,
      body: msgRecap(merchant.nom, passages, nouveaux, aRisque),
      merchantId: merchant.id,
      modele: "recap_hebdo",
    });
    sent++;
  }

  return { merchants: merchants.length, sent };
}
