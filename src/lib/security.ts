import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/* ---------------- Téléphone ---------------- */

/** Normalise un numéro sénégalais au format E.164 (+221...). Renvoie null si invalide. */
export function normalizePhone(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  let digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("00")) digits = "+" + digits.slice(2);
  if (!digits.startsWith("+")) {
    const d = digits.replace(/\D/g, "");
    if (d.startsWith("221")) digits = "+" + d;
    else if (d.length === 9) digits = "+221" + d;
    else digits = "+" + d;
  }
  if (!/^\+221(70|75|76|77|78)\d{7}$/.test(digits)) return null;
  return digits;
}

export function formatPhone(phone: string): string {
  const m = /^\+221(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(phone);
  return m ? `+221 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : phone;
}

/* ---------------- PIN ---------------- */

/** Sel aléatoire par utilisateur : format `s1$sel$hash`. */
export function hashPin(pin: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(pin, salt, 32).toString("hex");
  return `s1$${salt}$${hash}`;
}

/** Accepte le nouveau format (sel par utilisateur) et l'ancien (sel fixe). */
export function verifyPin(pin: string, stored: string | null): boolean {
  if (!stored) return false;
  let salt = "fideo-pin-salt";
  let hex = stored;
  if (stored.startsWith("s1$")) {
    const parts = stored.split("$");
    if (parts.length !== 3) return false;
    salt = parts[1];
    hex = parts[2];
  }
  const a = scryptSync(pin, salt, 32);
  const b = Buffer.from(hex, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

/* ---------------- Limites PIN ---------------- */

export const PIN_MAX_ATTEMPTS = 5;
export const PIN_LOCK_MINUTES = 15;
export const PIN_IP_MAX_FAILURES = 15;
export const PIN_IP_WINDOW_MINUTES = 10;

/** IP du client derrière le proxy Vercel. */
export function clientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}
