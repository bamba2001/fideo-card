import { randomBytes } from "node:crypto";
import { fail, ok, readJson, str } from "@/lib/api";
import {
  activeProgram, audit, getSession, normalizePhone, requestOtp, setSessionCookie, verifyOtp,
  type Customer, type MembershipRow, type Merchant,
} from "@/lib/auth";
import { get, now, run } from "@/lib/db";
import { finalThreshold, resolveParams } from "@/lib/loyalty";
import { isRealWhatsApp, msgBienvenue, sendMessage } from "@/lib/messaging";
import { planOf } from "@/lib/plans";
import { getProgramBundle } from "@/lib/queries";

export async function POST(req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const body = await readJson(req);
  const step = str(body.step, 10) || "request";
  const merchant = await get<Merchant>("SELECT * FROM merchants WHERE slug = ?", slug);
  if (!merchant || merchant.statut !== "actif") return fail("Ce commerce n'est pas disponible.", 404);
  const program = await activeProgram(merchant.id);
  if (!program || !program.actif) return fail("La carte de fidélité n'est pas encore active chez ce commerce.", 404);

  const phone = normalizePhone(body.telephone);
  if (!phone) return fail("Entrez un numéro de téléphone valide (ex. 77 123 45 67).");
  const prenom = str(body.prenom, 40);
  const consent = body.consentement === true || body.consentement === "on" || body.consentement === 1 || body.consentement === "true";

  if (step === "request") {
    if (prenom.length < 2) return fail("Indiquez votre prénom.");
    const existing = await get<{ id: number }>(
      `SELECT m.id FROM memberships m JOIN customers c ON c.id = m.customer_id
       WHERE m.program_id = ? AND c.telephone = ?`, program.id, phone,
    );
    if (!existing) {
      const plan = planOf(merchant.plan);
      const count = (await get<{ c: number }>("SELECT COUNT(*) AS c FROM memberships WHERE merchant_id = ?", merchant.id))?.c ?? 0;
      if (count >= plan.limiteClients) {
        return fail("Ce commerce a atteint sa limite de clients. Le commerçant doit passer au plan Starter.", 403);
      }
    }
    const res = await requestOtp(phone, "client");
    if (!res.ok) return fail(res.error, res.status ?? 429);
    return ok({ devCode: res.devCode, simulated: !isRealWhatsApp(), existing: Boolean(existing) });
  }

  if (step === "verify") {
    const res = await verifyOtp(str(body.telephone), "client", str(body.code, 10));
    if (!res.ok) return fail(res.error, 401);

    let customer = await get<Customer>("SELECT * FROM customers WHERE telephone = ?", phone);
    let customerId: number;
    if (customer) {
      customerId = customer.id;
      if (prenom.length >= 2) await run("UPDATE customers SET prenom = ? WHERE id = ?", prenom, customerId);
    } else {
      customerId = (await run(
        "INSERT INTO customers (telephone, prenom, date_naissance, langue, consentement, created_at) VALUES (?, ?, NULL, 'fr', ?, ?)",
        phone, prenom || "Client", consent ? 1 : 0, now(),
      )).lastInsertRowid;
      customer = (await get<Customer>("SELECT * FROM customers WHERE id = ?", customerId))!;
    }

    let membership = await get<MembershipRow>("SELECT * FROM memberships WHERE program_id = ? AND customer_id = ?", program.id, customerId);
    if (!membership) {
      const codeParrain = str(body.code_parrain, 20).toUpperCase();
      const parrain = codeParrain
        ? await get<MembershipRow>("SELECT * FROM memberships WHERE code_parrainage = ? AND merchant_id = ? AND program_id = ?", codeParrain, merchant.id, program.id)
        : undefined;
      const code = "F" + randomBytes(4).toString("hex").toUpperCase();
      const newId = (await run(
        `INSERT INTO memberships (customer_id, program_id, merchant_id, solde, niveau, consentement, code_parrainage, parrain_id, created_at)
         VALUES (?, ?, ?, 0, 'Bronze', ?, ?, ?, ?)`,
        customerId, program.id, merchant.id, consent ? 1 : 0, code, parrain?.id ?? null, now(),
      )).lastInsertRowid;
      membership = (await get<MembershipRow>("SELECT * FROM memberships WHERE id = ?", newId))!;

      const bundle = await getProgramBundle(merchant.id);
      const params = resolveParams(JSON.parse(program.params_json || "{}"));
      const bonus = program.type === "stamps" ? params.tamponsParPassage : 50;
      await run(
        "INSERT INTO visits (membership_id, store_id, staff_id, montant, valeur, statut, note, created_at) VALUES (?, NULL, NULL, 0, ?, 'valid', 'Bienvenue', ?)",
        membership.id, bonus, now(),
      );
      await run("UPDATE memberships SET solde = ? WHERE id = ?", bonus, membership.id);
      membership = { ...membership, solde: bonus };

      await sendMessage({
        to: phone, body: msgBienvenue(merchant.nom, customer.prenom), merchantId: merchant.id, customerId, modele: "bienvenue",
      });

      if (parrain) {
        await run(
          "INSERT INTO referrals (merchant_id, parrain_membership_id, filleul_membership_id, statut, created_at) VALUES (?, ?, ?, 'recompense', ?)",
          merchant.id, parrain.id, membership.id, now(),
        );
        const parrainCustomer = (await get<Customer>("SELECT * FROM customers WHERE id = ?", parrain.customer_id))!;
        const seuil = finalThreshold(bundle.rewards) || 10;
        const bonusParrain = program.type === "stamps" ? 1 : 50;
        const nextSolde = Math.min(seuil, parrain.solde + bonusParrain);
        await run("UPDATE memberships SET solde = ? WHERE id = ?", nextSolde, parrain.id);
        await sendMessage({
          to: parrainCustomer.telephone,
          body: `Merci ${parrainCustomer.prenom} ! Votre ami(e) ${customer.prenom} vient de s'inscrire chez ${merchant.nom} : vous gagnez ${program.type === "stamps" ? "1 tampon bonus" : "50 points bonus"}.`,
          merchantId: merchant.id, customerId: parrainCustomer.id, modele: "parrainage",
        });
      }
      await audit(merchant.id, `client:${customer.prenom}`, "inscription_client", "membership", { membershipId: membership.id, parrain: parrain?.id ?? null });
    }

    await setSessionCookie({ role: "client", uid: customerId });
    return ok({ redirect: "/mes-cartes", membershipId: membership.id });
  }

  return fail("Étape inconnue.", 400);
}

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const merchant = await get<Merchant>("SELECT * FROM merchants WHERE slug = ?", slug);
  if (!merchant) return fail("Commerce introuvable.", 404);
  const s = await getSession();
  return ok({ merchant: merchant.nom, connected: Boolean(s && s.role === "client") });
}
