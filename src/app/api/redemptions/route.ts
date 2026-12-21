import { fail, int, ok, readJson } from "@/lib/api";
import { audit, getActiveMerchantSession, type Customer, type MembershipRow, type Program, type RewardRow } from "@/lib/auth";
import { all, get, now, run, tx } from "@/lib/db";
import { rewardReady } from "@/lib/loyalty";
import { msgRecompenseUtilisee, sendMessage } from "@/lib/messaging";

export async function POST(req: Request) {
  const s = await getActiveMerchantSession();
  if (!s.ok) return fail(s.error, s.status);
  const { merchant, user } = s;
  const body = await readJson(req);

  const membershipId = int(body.membership_id, 0);
  const membership = await get<MembershipRow>("SELECT * FROM memberships WHERE id = ? AND merchant_id = ?", membershipId, merchant.id);
  if (!membership) return fail("Client introuvable.", 404);
  const program = (await get<Program>("SELECT * FROM programs WHERE merchant_id = ? ORDER BY id DESC LIMIT 1", merchant.id))!;
  const rewards = await all<RewardRow>("SELECT * FROM rewards WHERE program_id = ? ORDER BY seuil ASC", program.id);

  const rewardId = int(body.reward_id, 0);
  const reward = rewardId
    ? rewards.find((r) => r.id === rewardId)
    : rewardReady(membership.solde, rewards)
      ? [...rewards].sort((a, b) => b.seuil - a.seuil).find((r) => membership.solde >= r.seuil && r.type === "final")
      : undefined;
  if (!reward) return fail("Aucune récompense prête pour ce client.", 409);
  if (membership.solde < reward.seuil) return fail("Le solde du client n'est pas encore assez élevé pour cette récompense.", 409);

  const customer = (await get<Customer>("SELECT * FROM customers WHERE id = ?", membership.customer_id))!;
  const newSolde = membership.solde - reward.seuil;
  await tx(async () => {
    await run("INSERT INTO reward_redemptions (membership_id, reward_id, staff_id, libelle, created_at) VALUES (?, ?, ?, ?, ?)",
      membership.id, reward.id, user.id, reward.libelle, now());
    await run("UPDATE memberships SET solde = ? WHERE id = ?", newSolde, membership.id);
  });

  const message = msgRecompenseUtilisee(customer.prenom, reward.libelle, merchant.nom);
  await sendMessage({ to: customer.telephone, body: message, merchantId: merchant.id, customerId: customer.id, modele: "recompense_utilisee" });
  await audit(merchant.id, user.nom, "utilisation_recompense", "membership", { membershipId: membership.id, reward: reward.libelle });

  return ok({ solde: newSolde, libelle: reward.libelle, message, client: customer.prenom });
}
