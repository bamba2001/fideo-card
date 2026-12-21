import { fail, int, ok, readJson } from "@/lib/api";
import { getSession, type MembershipRow, type Merchant } from "@/lib/auth";
import { all, get, now, run, tx } from "@/lib/db";
import { finalThreshold } from "@/lib/loyalty";
import { planOf } from "@/lib/plans";
import { getProgramBundle } from "@/lib/queries";

export async function POST(req: Request) {
  const s = await getSession();
  if (!s || s.role !== "client") return fail("Connectez-vous à votre carte d'abord.", 401);
  const body = await readJson(req);
  const membershipId = int(body.membership_id, 0);
  const membership = await get<MembershipRow & { customer_id: number }>(
    "SELECT * FROM memberships WHERE id = ? AND customer_id = ?", membershipId, s.uid,
  );
  if (!membership) return fail("Carte introuvable.", 404);
  const merchant = (await get<Merchant>("SELECT * FROM merchants WHERE id = ?", membership.merchant_id))!;
  if (!planOf(merchant.plan).roue) return fail("La roue gagnante est disponible avec les plans Starter et Pro.", 403);

  const since7 = new Date(Date.now() - 7 * 86400000).toISOString();
  const last = await get<{ created_at: string }>("SELECT created_at FROM wheel_spins WHERE membership_id = ? ORDER BY id DESC LIMIT 1", membership.id);
  if (last && last.created_at >= since7) {
    return fail("Vous avez déjà tourné la roue cette semaine. Revenez dans quelques jours !", 429);
  }

  const prizes = await all<{ id: number; libelle: string; probabilite: number; stock: number | null }>(
    "SELECT id, libelle, probabilite, stock FROM wheel_prizes WHERE merchant_id = ? AND (stock IS NULL OR stock > 0)", merchant.id,
  );
  if (prizes.length === 0) return fail("La roue n'est pas encore prête chez ce commerce.", 404);

  const total = prizes.reduce((sum, p) => sum + Math.max(1, p.probabilite), 0);
  let ticket = Math.random() * total;
  let prize = prizes[prizes.length - 1];
  for (const p of prizes) {
    ticket -= Math.max(1, p.probabilite);
    if (ticket <= 0) { prize = p; break; }
  }

  let bonus = "";
  await tx(async () => {
    await run("INSERT INTO wheel_spins (membership_id, prize_id, created_at) VALUES (?, ?, ?)", membership.id, prize.id, now());
    if (prize.stock !== null) await run("UPDATE wheel_prizes SET stock = stock - 1 WHERE id = ?", prize.id);
    if (prize.libelle.toLowerCase().includes("tampon")) {
      const bundle = await getProgramBundle(merchant.id);
      const seuil = finalThreshold(bundle.rewards) || 10;
      const next = Math.min(seuil, membership.solde + 1);
      await run("UPDATE memberships SET solde = ? WHERE id = ?", next, membership.id);
      bonus = "Un tampon a été ajouté à votre carte.";
    }
  });

  return ok({ prize: prize.libelle, bonus });
}
