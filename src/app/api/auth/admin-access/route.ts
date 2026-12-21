import { createHash } from "node:crypto";
import { audit, setSessionCookie } from "@/lib/auth";
import { get, now, run } from "@/lib/db";

function text(message: string, status: number) {
  return new Response(message, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

/**
 * Connexion admin d'urgence : lien à usage unique généré par scripts/admin-access.mjs.
 * Le jeton est stocké haché (SHA-256), valable 10 minutes.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token") ?? "";
  if (!token) return text("Lien invalide.", 400);
  const hash = createHash("sha256").update(token).digest("hex");
  const row = await get<{ id: number; admin_id: number; expires_at: string; used: number }>(
    "SELECT id, admin_id, expires_at, used FROM admin_login_tokens WHERE token_hash = ?", hash,
  );
  if (!row || row.used || row.expires_at < now()) {
    return text("Lien expiré ou déjà utilisé. Générez un nouveau lien avec scripts/admin-access.mjs.", 400);
  }
  await run("UPDATE admin_login_tokens SET used = 1 WHERE id = ?", row.id);
  const admin = await get<{ id: number; nom: string }>("SELECT id, nom FROM admins WHERE id = ?", row.admin_id);
  if (!admin) return text("Compte administrateur introuvable.", 404);
  await setSessionCookie({ role: "admin", uid: admin.id, nom: admin.nom });
  await audit(null, `admin:${admin.nom}`, "connexion_admin_lien", "admin", admin.id);
  return new Response(null, { status: 302, headers: { Location: new URL("/admin", url.origin).toString() } });
}
