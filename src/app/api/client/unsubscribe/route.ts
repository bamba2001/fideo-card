import { fail, int, ok, readJson } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { get, run } from "@/lib/db";

export async function POST(req: Request) {
  const s = await getSession();
  if (!s || s.role !== "client") return fail("Connectez-vous à votre carte d'abord.", 401);
  const body = await readJson(req);
  const membershipId = int(body.membership_id, 0);
  const m = await get<{ id: number }>("SELECT id FROM memberships WHERE id = ? AND customer_id = ?", membershipId, s.uid);
  if (!m) return fail("Carte introuvable.", 404);
  await run("UPDATE memberships SET consentement = 0 WHERE id = ?", membershipId);
  await run("UPDATE customers SET consentement = 0 WHERE id = ?", s.uid);
  return ok({ message: "Vous ne recevrez plus de messages de ce commerce. Vos points restent valables." });
}
