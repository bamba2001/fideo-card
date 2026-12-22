import { createHash } from "node:crypto";
import { audit, clientIp, setSessionCookie } from "@/lib/auth";
import { get, now, run } from "@/lib/db";

const WINDOW_MINUTES = 10;
const MAX_ATTEMPTS = 10;

function text(message: string, status: number) {
  return new Response(message, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

/**
 * Connexion admin d'urgence : lien à usage unique généré par scripts/admin-access.mjs.
 * Authentification forte : jeton aléatoire de 256 bits, stocké haché (SHA-256), valable 10 minutes,
 * à usage unique. Les essais sont limités par adresse IP et chaque accès est journalisé.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const ip = clientIp(req);
  const since = new Date(Date.now() - WINDOW_MINUTES * 60 * 1000).toISOString();

  const attempts =
    (await get<{ c: number }>(
      "SELECT COUNT(*) AS c FROM login_attempts WHERE ip = ? AND telephone = 'admin-access' AND created_at > ?",
      ip, since,
    ))?.c ?? 0;
  if (attempts >= MAX_ATTEMPTS) {
    return text("Trop d'essais. Réessayez dans quelques minutes.", 429);
  }

  const token = url.searchParams.get("token") ?? "";
  if (!token) return text("Lien invalide.", 400);
  const hash = createHash("sha256").update(token).digest("hex");
  const row = await get<{ id: number; admin_id: number; expires_at: string; used: number }>(
    "SELECT id, admin_id, expires_at, used FROM admin_login_tokens WHERE token_hash = ?", hash,
  );
  if (!row || row.used || row.expires_at < now()) {
    await run("INSERT INTO login_attempts (ip, telephone, created_at) VALUES (?, 'admin-access', ?)", ip, now());
    await audit(null, `ip:${ip}`, "connexion_admin_lien_invalide", "admin", { statut: row ? (row.used ? "utilise" : "expire") : "inconnu" });
    return text("Lien expiré ou déjà utilisé. Générez un nouveau lien avec scripts/admin-access.mjs.", 400);
  }
  await run("UPDATE admin_login_tokens SET used = 1 WHERE id = ?", row.id);
  const admin = await get<{ id: number; nom: string }>("SELECT id, nom FROM admins WHERE id = ?", row.admin_id);
  if (!admin) return text("Compte administrateur introuvable.", 404);
  await setSessionCookie({ role: "admin", uid: admin.id, nom: admin.nom });
  await audit(null, `admin:${admin.nom}`, "connexion_admin_lien", "admin", { id: admin.id, ip });
  return new Response(null, { status: 302, headers: { Location: new URL("/admin", url.origin).toString() } });
}
