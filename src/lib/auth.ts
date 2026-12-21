import { createHmac, randomInt } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { all, get, now, run } from "./db";
import { isRealWhatsApp, sendMessage } from "./messaging";
import { normalizePhone } from "./security";

export {
  clientIp, formatPhone, hashPin, normalizePhone, verifyPin,
  PIN_IP_MAX_FAILURES, PIN_IP_WINDOW_MINUTES, PIN_LOCK_MINUTES, PIN_MAX_ATTEMPTS,
} from "./security";

export const SESSION_COOKIE = "fideo_session";
const SECRET = process.env.SESSION_SECRET ?? "fideo-card-dev-secret-change-me";
const SESSION_DAYS = 7;

export type Session =
  | { role: "merchant"; uid: number; merchantId: number; staffRole: "owner" | "staff"; nom: string; exp: number }
  | { role: "client"; uid: number; exp: number }
  | { role: "admin"; uid: number; exp: number };

export type SessionInput =
  | { role: "merchant"; uid: number; merchantId: number; staffRole: "owner" | "staff"; nom: string }
  | { role: "client"; uid: number }
  | { role: "admin"; uid: number; nom?: string };

/* ---------------- Sessions ---------------- */

function sign(data: string): string {
  return createHmac("sha256", SECRET).update(data).digest("base64url");
}

export function signToken(payload: SessionInput): string {
  const full = { ...payload, exp: Math.floor(Date.now() / 1000) + SESSION_DAYS * 86400 };
  const body = Buffer.from(JSON.stringify(full)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function verifyToken(token: string | undefined): Session | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  if (sign(body) !== sig) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Session;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionInput): Promise<void> {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, signToken(payload), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 86400,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<Session | null> {
  await connection();
  const jar = await cookies();
  return verifyToken(jar.get(SESSION_COOKIE)?.value);
}

export async function getMerchantSession() {
  await connection();
  const s = await getSession();
  if (!s || s.role !== "merchant") return null;
  const merchant = await get<Merchant>("SELECT * FROM merchants WHERE id = ?", s.merchantId);
  const user = await get<MerchantUser>("SELECT * FROM merchant_users WHERE id = ?", s.uid);
  if (!merchant || !user) return null;
  return { session: s, merchant, user };
}

export type ActiveMerchantResult =
  | { ok: true; session: Session; merchant: Merchant; user: MerchantUser }
  | { ok: false; error: string; status: number };

/**
 * Session commerçant utilisable : renvoie 401 sans session, 403 si le commerce est suspendu.
 * À utiliser dans toutes les routes API de l'espace commerçant.
 */
export async function getActiveMerchantSession(): Promise<ActiveMerchantResult> {
  const s = await getMerchantSession();
  if (!s) return { ok: false, error: "Connectez-vous d'abord.", status: 401 };
  if (s.merchant.statut !== "actif") {
    return { ok: false, error: "Ce commerce est suspendu. Contactez Fidéo Card.", status: 403 };
  }
  return { ok: true, session: s.session, merchant: s.merchant, user: s.user };
}

/* ---------------- OTP ---------------- */

export type OtpPurpose = "connexion" | "inscription" | "client" | "admin";

export type OtpRequestResult = { ok: true; devCode?: string } | { ok: false; error: string; status?: number };

export async function requestOtp(rawPhone: string, but: OtpPurpose): Promise<OtpRequestResult> {
  const phone = normalizePhone(rawPhone);
  if (!phone) return { ok: false, error: "Entrez un numéro de téléphone valide (ex. 77 123 45 67)." };
  // En production, un code non envoyé (WhatsApp non configuré) ne doit jamais être créé
  // ni renvoyé au navigateur.
  if (process.env.NODE_ENV === "production" && !isRealWhatsApp()) {
    return {
      ok: false,
      status: 503,
      error: "L'envoi des codes par WhatsApp n'est pas encore activé. Contactez Fidéo Card.",
    };
  }
  const tenMinAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const recent = await get<{ c: number }>(
    "SELECT COUNT(*) AS c FROM otp_codes WHERE telephone = ? AND but = ? AND created_at > ?",
    phone, but, tenMinAgo,
  );
  if ((recent?.c ?? 0) >= 5) {
    return { ok: false, error: "Trop de demandes de code. Réessayez dans quelques minutes." };
  }
  const code = String(randomInt(100000, 1000000));
  const expires = new Date(Date.now() + 5 * 60 * 1000).toISOString();
  await run(
    "INSERT INTO otp_codes (telephone, code, but, expires_at, created_at) VALUES (?, ?, ?, ?, ?)",
    phone, code, but, expires, now(),
  );
  await sendMessage({
    to: phone,
    body: `Fidéo Card : votre code de vérification est ${code}. Il est valable 5 minutes. Ne le partagez pas.`,
    modele: "otp",
    canal: "whatsapp",
    templateParams: [code],
  });
  // Le code à l'écran n'existe qu'en développement local.
  return { ok: true, devCode: process.env.NODE_ENV !== "production" ? code : undefined };
}

export async function verifyOtp(rawPhone: string, but: OtpPurpose, code: string): Promise<{ ok: true; phone: string } | { ok: false; error: string }> {
  const phone = normalizePhone(rawPhone);
  if (!phone) return { ok: false, error: "Numéro invalide." };
  const row = await get<{ id: number; code: string; tentatives: number; expires_at: string }>(
    "SELECT id, code, tentatives, expires_at FROM otp_codes WHERE telephone = ? AND but = ? AND used = 0 ORDER BY id DESC LIMIT 1",
    phone, but,
  );
  if (!row) return { ok: false, error: "Aucun code en attente. Demandez un nouveau code." };
  if (row.expires_at < now()) return { ok: false, error: "Le code a expiré. Demandez un nouveau code." };
  if (row.tentatives >= 5) return { ok: false, error: "Trop de tentatives. Demandez un nouveau code." };
  if (row.code !== code.trim()) {
    await run("UPDATE otp_codes SET tentatives = tentatives + 1 WHERE id = ?", row.id);
    return { ok: false, error: "Code incorrect. Vérifiez le code reçu." };
  }
  await run("UPDATE otp_codes SET used = 1 WHERE id = ?", row.id);
  return { ok: true, phone };
}

/* ---------------- Audit ---------------- */

export async function audit(merchantId: number | null, acteur: string, action: string, entite = "", details: unknown = ""): Promise<void> {
  await run(
    "INSERT INTO audit_logs (merchant_id, acteur, action, entite, details, created_at) VALUES (?, ?, ?, ?, ?, ?)",
    merchantId, acteur, action, entite, typeof details === "string" ? details : JSON.stringify(details), now(),
  );
}

/* ---------------- Types lignes ---------------- */

export type Merchant = {
  id: number; nom: string; metier: string; telephone: string; ville: string; quartier: string; logo_url: string | null;
  couleur_primaire: string; couleur_secondaire: string; slug: string; plan: string; statut: string;
  inactive_jours: number; created_at: string;
};
export type MerchantUser = {
  id: number; merchant_id: number; nom: string; telephone: string; role: "owner" | "staff"; pin_hash: string | null;
  failed_attempts?: number; locked_until?: string | null; created_at: string;
};
export type Program = {
  id: number; merchant_id: number; type: "stamps" | "points" | "tiers"; params_json: string; design_json: string;
  description: string; conditions: string; date_expiration: string | null; actif: number; created_at: string;
};
export type RewardRow = {
  id: number; program_id: number; seuil: number; libelle: string; type: "final" | "intermediaire"; expiration_jours: number | null;
};
export type Customer = {
  id: number; telephone: string; prenom: string; date_naissance: string | null; langue: string; consentement: number; created_at: string;
};
export type MembershipRow = {
  id: number; customer_id: number; program_id: number; merchant_id: number; solde: number; niveau: string;
  consentement: number; code_parrainage: string; parrain_id: number | null; created_at: string;
};
export type VisitRow = {
  id: number; membership_id: number; store_id: number | null; staff_id: number | null; montant: number; valeur: number;
  statut: "valid" | "cancelled"; motif_annulation: string | null; idempotency_key: string | null; note: string; created_at: string;
};

export function activeProgram(merchantId: number): Promise<Program | undefined> {
  return get<Program>("SELECT * FROM programs WHERE merchant_id = ? ORDER BY id DESC LIMIT 1", merchantId);
}

export function programRewards(programId: number): RewardRow[] | Promise<RewardRow[]> {
  return all<RewardRow>("SELECT * FROM rewards WHERE program_id = ? ORDER BY seuil ASC", programId);
}

export function allProgramsSummary() {
  return all<{ merchant_id: number; id: number }>("SELECT merchant_id, id FROM programs ORDER BY id");
}
