import { fail, ok, readJson, slugify, str } from "@/lib/api";
import {
  audit, clearSessionCookie, normalizePhone, requestOtp, setSessionCookie, verifyOtp, verifyPin,
  type Merchant, type MerchantUser,
} from "@/lib/auth";
import { isRealWhatsApp } from "@/lib/messaging";
import { get, now, run, tx } from "@/lib/db";
import { templateForMetier, METIERS } from "@/lib/templates";
import { getSession } from "@/lib/auth";

export async function POST(req: Request, ctx: { params: Promise<{ action: string }> }) {
  const { action } = await ctx.params;
  const body = await readJson(req);

  if (action === "logout") {
    await clearSessionCookie();
    return ok({ redirect: "/" });
  }

  if (action === "request-otp") {
    const but = body.but === "admin" ? "admin" : "connexion";
    const phone = normalizePhone(body.telephone);
    if (!phone) return fail("Entrez un numéro de téléphone valide (ex. 77 123 45 67).");
    const admin = await get<{ id: number }>("SELECT id FROM admins WHERE telephone = ?", phone);
    const user = await get<MerchantUser>("SELECT * FROM merchant_users WHERE telephone = ? LIMIT 1", phone);
    if (but === "admin" && !admin) return fail("Ce numéro n'est pas un compte administrateur.", 404);
    if (!admin && !user) return fail("Aucun compte trouvé avec ce numéro. Créez votre carte d'abord.", 404);
    const res = await requestOtp(phone, but);
    if (!res.ok) return fail(res.error, 429);
    return ok({ devCode: res.devCode, simulated: !isRealWhatsApp() });
  }

  if (action === "verify-otp") {
    const but = body.but === "admin" ? "admin" : "connexion";
    const res = await verifyOtp(str(body.telephone), but, str(body.code, 10));
    if (!res.ok) return fail(res.error, 401);
    const phone = res.phone;

    const admin = await get<{ id: number; nom: string }>("SELECT * FROM admins WHERE telephone = ?", phone);
    if (admin && (but === "admin" || !(await get<MerchantUser>("SELECT * FROM merchant_users WHERE telephone = ? LIMIT 1", phone)))) {
      await setSessionCookie({ role: "admin", uid: admin.id, nom: admin.nom });
      await audit(null, `admin:${admin.nom}`, "connexion_admin", "admin", admin.id);
      return ok({ redirect: "/admin" });
    }

    const user = await get<MerchantUser>("SELECT * FROM merchant_users WHERE telephone = ? LIMIT 1", phone);
    if (!user) return fail("Aucun compte trouvé avec ce numéro.", 404);
    const merchant = await get<Merchant>("SELECT * FROM merchants WHERE id = ?", user.merchant_id);
    if (!merchant) return fail("Commerce introuvable.", 404);
    await setSessionCookie({
      role: "merchant", uid: user.id, merchantId: merchant.id, staffRole: user.role, nom: user.nom,
    });
    await audit(merchant.id, user.nom, "connexion", "merchant_user", user.id);
    return ok({ redirect: "/app" });
  }

  if (action === "pin") {
    const phone = normalizePhone(body.telephone);
    const pin = str(body.pin, 8);
    if (!phone || !/^\d{4,6}$/.test(pin)) return fail("Entrez votre numéro et votre code PIN (4 chiffres).");
    const user = await get<MerchantUser>("SELECT * FROM merchant_users WHERE telephone = ? LIMIT 1", phone);
    if (!user || !verifyPin(pin, user.pin_hash)) return fail("Numéro ou code PIN incorrect.", 401);
    const merchant = await get<Merchant>("SELECT * FROM merchants WHERE id = ?", user.merchant_id);
    if (!merchant) return fail("Commerce introuvable.", 404);
    if (merchant.statut !== "actif") return fail("Ce commerce est suspendu. Contactez Fidéo Card.", 403);
    await setSessionCookie({
      role: "merchant", uid: user.id, merchantId: merchant.id, staffRole: user.role, nom: user.nom,
    });
    await audit(merchant.id, user.nom, "connexion_pin", "merchant_user", user.id);
    return ok({ redirect: "/app" });
  }

  if (action === "signup") {
    const nom = str(body.nom, 80);
    const commerce = str(body.commerce, 80);
    const metier = str(body.metier, 60);
    const ville = str(body.ville, 80);
    const quartier = str(body.quartier, 80);
    const phone = normalizePhone(body.telephone);
    if (nom.length < 2) return fail("Indiquez votre nom.");
    if (commerce.length < 2) return fail("Indiquez le nom de votre commerce.");
    if (!METIERS.includes(metier)) return fail("Choisissez votre métier.");
    if (!ville) return fail("Indiquez votre ville.");
    if (!phone) return fail("Entrez un numéro WhatsApp valide (ex. 77 123 45 67).");
    if ((await get("SELECT id FROM merchant_users WHERE telephone = ? LIMIT 1", phone)) || (await get("SELECT id FROM admins WHERE telephone = ?", phone))) {
      return fail("Ce numéro a déjà un compte. Connectez-vous plutôt.", 409);
    }

    const base = slugify(commerce);
    let slug = base;
    for (let i = 2; await get("SELECT id FROM merchants WHERE slug = ?", slug); i++) slug = `${base}-${i}`;
    const tpl = templateForMetier(metier);
    const created = now();

    const merchantId = await tx(async () => {
      const mid = (await run(
        `INSERT INTO merchants (nom, metier, telephone, ville, quartier, couleur_primaire, couleur_secondaire, slug, plan, statut, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'gratuit', 'actif', ?)`,
        commerce, metier, phone, ville, quartier, tpl.couleurPrimaire, tpl.couleurSecondaire, slug, created,
      )).lastInsertRowid;
      const uid = (await run(
        "INSERT INTO merchant_users (merchant_id, nom, telephone, role, created_at) VALUES (?, ?, ?, 'owner', ?)",
        mid, nom, phone, created,
      )).lastInsertRowid;
      await run(
        "INSERT INTO stores (merchant_id, nom, adresse, quartier, ville, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        mid, commerce, quartier, quartier, ville, created,
      );
      const pid = (await run(
        `INSERT INTO programs (merchant_id, type, params_json, design_json, description, conditions, actif, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
        mid, tpl.type, JSON.stringify(tpl.params), JSON.stringify({ fond: tpl.couleurPrimaire, accent: tpl.couleurSecondaire }),
        `Programme de fidélité ${commerce}`, "Valable sur présentation de la carte.", created,
      )).lastInsertRowid;
      for (const r of tpl.rewards) {
        await run("INSERT INTO rewards (program_id, seuil, libelle, type, expiration_jours) VALUES (?, ?, ?, ?, ?)",
          pid, r.seuil, r.libelle, r.type, r.type === "final" ? 60 : null);
      }
      await run(
        "INSERT INTO subscriptions (merchant_id, plan, statut, periode, created_at) VALUES (?, 'gratuit', 'actif', 'mensuel', ?)",
        mid, created,
      );
      await run("INSERT INTO audit_logs (merchant_id, acteur, action, entite, details, created_at) VALUES (?, ?, 'inscription', 'merchant', ?, ?)",
        mid, nom, JSON.stringify({ commerce, metier, ville }), created);
      return { mid, uid };
    });

    await setSessionCookie({
      role: "merchant", uid: merchantId.uid, merchantId: merchantId.mid, staffRole: "owner", nom,
    });
    return ok({ redirect: "/app" });
  }

  return fail("Action inconnue.", 404);
}

export async function GET() {
  const s = await getSession();
  return ok({ session: s ? { role: s.role } : null });
}
