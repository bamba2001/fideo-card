import { fail, int, ok, readJson, str } from "@/lib/api";
import { audit, getMerchantSession, hashPin, normalizePhone } from "@/lib/auth";
import { get, now, run } from "@/lib/db";
import { planOf } from "@/lib/plans";

export async function POST(req: Request) {
  const s = await getMerchantSession();
  if (!s) return fail("Connectez-vous d'abord.", 401);
  if (s.session.role === "merchant" && s.session.staffRole !== "owner") return fail("Seul le propriétaire gère l'équipe.", 403);
  const { merchant } = s;
  const plan = planOf(merchant.plan);
  const body = await readJson(req);
  const kind = str(body.kind, 20);

  if (kind === "unlock") {
    const id = int(body.id, 0);
    const target = await get<{ id: number }>("SELECT id FROM merchant_users WHERE id = ? AND merchant_id = ?", id, merchant.id);
    if (!target) return fail("Employé introuvable.", 404);
    await run("UPDATE merchant_users SET failed_attempts = 0, locked_until = NULL WHERE id = ?", id);
    await audit(merchant.id, s.user.nom, "deverrouillage_compte", "merchant_user", { id });
    return ok({ message: "Compte déverrouillé." });
  }

  if (kind === "employee") {
    if (!plan.employes) return fail("Les comptes employés sont disponibles avec le plan Pro.", 403);
    const nom = str(body.nom, 80);
    const phone = normalizePhone(body.telephone);
    const pin = str(body.pin, 6);
    if (nom.length < 2) return fail("Indiquez le nom de l'employé.");
    if (!phone) return fail("Entrez un numéro de téléphone valide pour l'employé.");
    if (!/^\d{4,6}$/.test(pin)) return fail("Le code PIN doit contenir 4 chiffres.");
    if (await get("SELECT id FROM merchant_users WHERE telephone = ?", phone)) return fail("Ce numéro est déjà utilisé.", 409);
    const id = (await run(
      "INSERT INTO merchant_users (merchant_id, nom, telephone, role, pin_hash, created_at) VALUES (?, ?, ?, 'staff', ?, ?)",
      merchant.id, nom, phone, hashPin(pin), now(),
    )).lastInsertRowid;
    await audit(merchant.id, s.user.nom, "ajout_employe", "merchant_user", { id, nom });
    return ok({ id, message: `${nom} peut maintenant valider les passages avec son PIN.` });
  }

  if (kind === "store") {
    if (!plan.multiBoutiques) return fail("Les boutiques multiples sont disponibles avec le plan Pro.", 403);
    const nom = str(body.nom, 80);
    const adresse = str(body.adresse, 120);
    const quartier = str(body.quartier, 80);
    const ville = str(body.ville, 80) || merchant.ville;
    if (nom.length < 2) return fail("Indiquez le nom de la boutique.");
    const id = (await run(
      "INSERT INTO stores (merchant_id, nom, adresse, quartier, ville, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      merchant.id, nom, adresse, quartier, ville, now(),
    )).lastInsertRowid;
    await audit(merchant.id, s.user.nom, "ajout_boutique", "store", { id, nom });
    return ok({ id, message: `Boutique « ${nom} » ajoutée.` });
  }

  return fail("Type inconnu.", 422);
}

export async function DELETE(req: Request) {
  const s = await getMerchantSession();
  if (!s) return fail("Connectez-vous d'abord.", 401);
  if (s.session.role === "merchant" && s.session.staffRole !== "owner") return fail("Seul le propriétaire gère l'équipe.", 403);
  const body = await readJson(req);
  const kind = str(body.kind, 20);
  const id = int(body.id, 0);
  if (kind === "employee") {
    const user = await get<{ role: string }>("SELECT role FROM merchant_users WHERE id = ? AND merchant_id = ?", id, s.merchant.id);
    if (!user) return fail("Employé introuvable.", 404);
    if (user.role === "owner") return fail("Le propriétaire ne peut pas être retiré.", 403);
    await run("DELETE FROM merchant_users WHERE id = ? AND merchant_id = ? AND role = 'staff'", id, s.merchant.id);
    await audit(s.merchant.id, s.user.nom, "retrait_employe", "merchant_user", { id });
    return ok({ message: "Employé retiré." });
  }
  if (kind === "store") {
    const count = (await get<{ c: number }>("SELECT COUNT(*) AS c FROM stores WHERE merchant_id = ?", s.merchant.id))?.c ?? 0;
    if (count <= 1) return fail("Il faut garder au moins une boutique.", 422);
    await run("DELETE FROM stores WHERE id = ? AND merchant_id = ?", id, s.merchant.id);
    return ok({ message: "Boutique retirée." });
  }
  return fail("Type inconnu.", 422);
}
