// Vide toutes les tables de la base Turso (données de démo comprises) et remet les
// compteurs AUTOINCREMENT à zéro. Refuse de tourner sur une base locale.
//
//   node scripts/clean-demo.mjs --yes
//   node scripts/clean-demo.mjs --yes --admin-phone="77 123 45 67"
//
// Avec --admin-phone, un seul compte admin est recréé avec ce numéro.

import { createClient } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
if (!args.includes("--yes")) {
  console.error("Ce script vide TOUTES les tables de la base Turso.\nRelancez avec : node scripts/clean-demo.mjs --yes [--admin-phone=\"77 123 45 67\"]");
  process.exit(1);
}
const adminArg = args.find((a) => a.startsWith("--admin-phone="));

const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const url = process.env.TURSO_DATABASE_URL;
if (!url || url.startsWith("file:")) {
  console.error("TURSO_DATABASE_URL doit pointer vers la base distante (Turso).");
  process.exit(1);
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

let adminPhone = null;
if (adminArg) {
  adminPhone = normalizePhone(adminArg.slice("--admin-phone=".length));
  if (!adminPhone) {
    console.error("Numéro admin invalide. Exemple : --admin-phone=\"77 123 45 67\"");
    process.exit(1);
  }
}

const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
const tables = (await client.execute(
  "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
)).rows.map((r) => String(r[0]));

await client.execute(`CREATE TABLE IF NOT EXISTS admin_login_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT, admin_id INTEGER NOT NULL, token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL, used INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
)`);
if (!tables.includes("admin_login_tokens")) tables.push("admin_login_tokens");

const before = {};
let beforeTotal = 0;
for (const t of tables) {
  const c = Number((await client.execute(`SELECT COUNT(*) FROM "${t}"`)).rows[0][0]);
  before[t] = c;
  beforeTotal += c;
}
console.log(`Avant : ${beforeTotal} lignes sur ${tables.length} tables.`);

for (const t of tables) {
  await client.execute(`DELETE FROM "${t}"`);
}
try {
  await client.execute("DELETE FROM sqlite_sequence");
} catch {
  // pas de compteur AUTOINCREMENT à remettre à zéro
}

if (adminPhone) {
  await client.execute({ sql: "INSERT INTO admins (nom, telephone) VALUES (?, ?)", args: ["Admin Fidéo", adminPhone] });
  console.log(`Compte admin créé : ${adminPhone}.`);
}

let afterTotal = 0;
for (const t of tables) {
  const c = Number((await client.execute(`SELECT COUNT(*) FROM "${t}"`)).rows[0][0]);
  afterTotal += c;
  if (c !== 0) console.log(`  ${t}: ${c} ligne(s)`);
}
const seq = await client.execute("SELECT COUNT(*) FROM sqlite_sequence").catch(() => ({ rows: [[0]] }));
console.log(`Après : ${afterTotal} ligne(s) au total, ${Number(seq.rows[0][0])} compteur(s) AUTOINCREMENT actif(s).`);
console.log("Base Turso nettoyée.");
