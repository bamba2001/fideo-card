// Génère un lien de connexion admin à usage unique (valable 10 minutes).
//
//   node scripts/admin-access.mjs "77 123 45 67"
//   node scripts/admin-access.mjs "77 123 45 67" --url=http://127.0.0.1:3000
//
// Crée le compte admin si le numéro n'existe pas encore. Le jeton est stocké haché
// en base ; le lien affiché ne peut être utilisé qu'une seule fois.

import { createHash, randomBytes } from "node:crypto";
import { createClient } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";

const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

function normalizePhone(raw) {
  if (typeof raw !== "string") return null;
  let digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("00")) digits = "+" + digits.slice(2);
  if (!digits.startsWith("+")) {
    const d = digits.replace(/\D/g, "");
    if (d.startsWith("221")) digits = "+" + d;
    else if (d.length === 9) digits = "+221" + d;
    else digits = "+" + d;
  }
  return /^\+221(70|75|76|77|78)\d{7}$/.test(digits) ? digits : null;
}

const args = process.argv.slice(2);
const urlArg = args.find((a) => a.startsWith("--url="));
const phoneArg = args.find((a) => !a.startsWith("--"));
if (!phoneArg) {
  console.error("Usage : node scripts/admin-access.mjs \"77 123 45 67\" [--url=https://fideo-card.vercel.app]");
  process.exit(1);
}
const phone = normalizePhone(phoneArg);
if (!phone) {
  console.error("Numéro sénégalais invalide. Exemple : 77 123 45 67");
  process.exit(1);
}
if (!process.env.TURSO_DATABASE_URL) {
  console.error("TURSO_DATABASE_URL est manquant.");
  process.exit(1);
}

const base = (urlArg ? urlArg.slice("--url=".length) : process.env.NEXT_PUBLIC_APP_URL || "https://fideo-card.vercel.app").replace(/\/$/, "");
const client = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN });

await client.execute(`CREATE TABLE IF NOT EXISTS admin_login_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT, admin_id INTEGER NOT NULL, token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL, used INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
)`);

let admin = (await client.execute({ sql: "SELECT id, nom FROM admins WHERE telephone = ?", args: [phone] })).rows[0];
if (!admin) {
  const res = await client.execute({
    sql: "INSERT INTO admins (nom, telephone) VALUES (?, ?)",
    args: ["Admin Fidéo", phone],
  });
  admin = { id: Number(res.lastInsertRowid), nom: "Admin Fidéo" };
  console.log(`Compte admin créé pour ${phone}.`);
}

const token = randomBytes(32).toString("base64url");
const hash = createHash("sha256").update(token).digest("hex");
const now = Date.now();
const createdAt = new Date(now).toISOString();
const expiresAt = new Date(now + 10 * 60 * 1000).toISOString();
await client.execute({
  sql: "INSERT INTO admin_login_tokens (admin_id, token_hash, expires_at, used, created_at) VALUES (?, ?, ?, 0, ?)",
  args: [Number(admin.id), hash, expiresAt, createdAt],
});

console.log("");
console.log("Lien de connexion admin (valable 10 minutes, usage unique) :");
console.log(`${base}/api/auth/admin-access?token=${token}`);
console.log("");
console.log("Ne partagez pas ce lien. Relancez le script pour en générer un nouveau.");
