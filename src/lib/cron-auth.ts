import { timingSafeEqual } from "node:crypto";

function safeEqual(a: string, b: string): boolean {
  const A = Buffer.from(a, "utf8");
  const B = Buffer.from(b, "utf8");
  return A.length === B.length && timingSafeEqual(A, B);
}

export type CronHeaders = {
  authorization?: string | null;
  cronSecret?: string | null;
};

/**
 * Autorise un appel cron si le secret est fourni et identique.
 * Vercel envoie automatiquement `Authorization: Bearer <CRON_SECRET>`.
 * Le premier appel à `secret` est utilisé si aucun n'est passé.
 */
export function isAuthorizedCron(
  headers: CronHeaders,
  secret: string = process.env.CRON_SECRET ?? "",
): boolean {
  if (!secret) return false;
  const auth = headers.authorization ?? "";
  if (auth.startsWith("Bearer ") && safeEqual(auth.slice(7), secret)) return true;
  if (headers.cronSecret && safeEqual(headers.cronSecret, secret)) return true;
  return false;
}

/** Réponse d'erreur si l'appel n'est pas autorisé, sinon `null`. */
export function cronDenied(req: Request, secret: string = process.env.CRON_SECRET ?? ""): Response | null {
  const json = (error: string, status: number) =>
    new Response(JSON.stringify({ ok: false, error }), {
      status,
      headers: { "Content-Type": "application/json" },
    });

  if (!secret) return json("CRON_SECRET n'est pas configuré.", 503);
  const allowed = isAuthorizedCron(
    { authorization: req.headers.get("authorization"), cronSecret: req.headers.get("x-cron-secret") },
    secret,
  );
  if (!allowed) return json("Non autorisé.", 401);
  return null;
}
