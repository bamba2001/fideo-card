import { fail, int, ok, readJson, str } from "@/lib/api";
import { audit, getMerchantSession } from "@/lib/auth";
import { now, run } from "@/lib/db";

export async function POST(req: Request) {
  const s = await getMerchantSession();
  if (!s) return fail("Connectez-vous d'abord.", 401);
  if (s.session.role === "merchant" && s.session.staffRole !== "owner") return fail("Seul le propriétaire peut gérer les offres.", 403);
  const body = await readJson(req);
  const titre = str(body.titre, 80);
  const texte = str(body.texte, 200);
  if (titre.length < 3) return fail("Donnez un titre à votre offre.", 422);
  const id = (await run("INSERT INTO offers (merchant_id, titre, texte, actif, created_at) VALUES (?, ?, ?, 1, ?)", s.merchant.id, titre, texte, now())).lastInsertRowid;
  await audit(s.merchant.id, s.user.nom, "creation_offre", "offer", { id });
  return ok({ id, message: "Offre publiée sur les cartes de vos clients." });
}

export async function DELETE(req: Request) {
  const s = await getMerchantSession();
  if (!s) return fail("Connectez-vous d'abord.", 401);
  if (s.session.role === "merchant" && s.session.staffRole !== "owner") return fail("Seul le propriétaire peut gérer les offres.", 403);
  const body = await readJson(req);
  const id = int(body.id, 0);
  await run("DELETE FROM offers WHERE id = ? AND merchant_id = ?", id, s.merchant.id);
  return ok({ message: "Offre retirée." });
}
