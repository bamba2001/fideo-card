import { fail, ok, readJson } from "@/lib/api";
import { clientIp } from "@/lib/auth";
import { all, get, now, run } from "@/lib/db";
import { sendMessage } from "@/lib/messaging";
import { CONSENT_TEXT, validatePreInscription } from "@/lib/preinscription";

const RATE_WINDOW_MINUTES = 10;
const RATE_MAX_PER_IP = 10;

/** Formulaire de pré-inscription : validation +221, consentement journalisé, anti-spam, alerte équipe. */
export async function POST(request: Request) {
  const ip = clientIp(request);
  const since = new Date(Date.now() - RATE_WINDOW_MINUTES * 60 * 1000).toISOString();

  const recent = (
    await get<{ c: number }>(
      "SELECT COUNT(*) AS c FROM login_attempts WHERE ip = ? AND telephone = 'preinscription' AND created_at > ?",
      ip, since,
    )
  )?.c ?? 0;
  if (recent >= RATE_MAX_PER_IP) {
    return fail("Trop de demandes depuis votre connexion. Réessayez dans quelques minutes.", 429);
  }

  const body = await readJson(request);
  // Chaque tentative est comptée pour limiter les envois répétés.
  await run(
    "INSERT INTO login_attempts (ip, telephone, created_at) VALUES (?, 'preinscription', ?)",
    ip, now(),
  );

  const result = validatePreInscription(body);
  if (!result.ok) return fail(result.error, result.status);
  const { commerce, metier, telephone, ville } = result.value;
  const createdAt = now();

  await run(
    `INSERT INTO preinscriptions (commerce, metier, telephone, ville, statut, consentement, consentement_texte, consentement_le, created_at)
     VALUES (?, ?, ?, ?, 'nouveau', 1, ?, ?, ?)`,
    commerce, metier, telephone, ville, CONSENT_TEXT, createdAt, createdAt,
  );

  // Prévient l'équipe Fidéo Card sur WhatsApp (comptes administrateurs).
  try {
    const admins = await all<{ telephone: string }>("SELECT telephone FROM admins");
    const body = `Nouvelle pré-inscription Fidéo Card : ${commerce} (${metier}, ${ville}) — ${telephone}. Consentement WhatsApp enregistré.`;
    for (const admin of admins) {
      await sendMessage({ to: admin.telephone, body, modele: "preinscription_equipe", canal: "whatsapp" });
    }
  } catch (err) {
    console.error("[preinscription] notification équipe", err);
  }

  return ok({ message: "Merci, c’est noté ! Notre équipe vous contacte sur WhatsApp." });
}
