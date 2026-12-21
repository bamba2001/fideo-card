import { fail, ok, readJson, str } from "@/lib/api";
import { audit, getActiveMerchantSession } from "@/lib/auth";
import { now, run } from "@/lib/db";
import { SEGMENTS, type SegmentKey } from "@/lib/templates";

export async function POST(req: Request) {
  const s = await getActiveMerchantSession();
  if (!s.ok) return fail(s.error, s.status);
  if (s.session.role === "merchant" && s.session.staffRole !== "owner") return fail("Seul le propriétaire peut envoyer des messages.", 403);
  const body = await readJson(req);
  const nom = str(body.nom, 80) || "Campagne";
  const segment = str(body.segment, 30) as SegmentKey;
  const canal = body.canal === "sms" || body.canal === "pwa" ? body.canal : "whatsapp";
  const message = str(body.message, 600);
  if (!(segment in SEGMENTS)) return fail("Choisissez un segment de clients.", 422);
  if (message.length < 5) return fail("Écrivez votre message (5 caractères minimum).", 422);

  const id = (await run(
    "INSERT INTO campaigns (merchant_id, nom, segment, canal, message, statut, created_at) VALUES (?, ?, ?, ?, ?, 'brouillon', ?)",
    s.merchant.id, nom, segment, canal, message, now(),
  )).lastInsertRowid;
  await audit(s.merchant.id, s.user.nom, "creation_campagne", "campaign", { id, segment });
  return ok({ id, message: "Campagne enregistrée." });
}
