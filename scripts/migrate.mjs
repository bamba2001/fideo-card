// Applique les migrations de schéma sur la base Turso (et sur la base locale si elle existe).
// Idempotent : peut être relancé sans risque.
//
//   node scripts/migrate.mjs

import { DatabaseSync } from "node:sqlite";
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

const CREATE_ADMIN_TOKENS = `CREATE TABLE IF NOT EXISTS admin_login_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT, admin_id INTEGER NOT NULL, token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL, used INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
)`;
const CREATE_LOGIN_ATTEMPTS = `CREATE TABLE IF NOT EXISTS login_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ip TEXT NOT NULL, telephone TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL
)`;
const CREATE_ATTEMPTS_INDEX = `CREATE INDEX IF NOT EXISTS idx_attempts_ip ON login_attempts(ip, created_at)`;

async function columnsOf(client, table) {
  const res = await client.execute(`PRAGMA table_info(${table})`);
  return res.rows.map((r) => String(r[1]));
}

/** Ajoute les colonnes manquantes de preinscriptions (consentement journalisé). */
async function migratePreinscriptions(client) {
  const cols = await columnsOf(client, "preinscriptions");
  if (cols.length === 0) return;
  if (!cols.includes("consentement")) {
    await client.execute("ALTER TABLE preinscriptions ADD COLUMN consentement INTEGER NOT NULL DEFAULT 0");
    console.log("preinscriptions.consentement ajoutée.");
  }
  if (!cols.includes("consentement_texte")) {
    await client.execute("ALTER TABLE preinscriptions ADD COLUMN consentement_texte TEXT NOT NULL DEFAULT ''");
    console.log("preinscriptions.consentement_texte ajoutée.");
  }
  if (!cols.includes("consentement_le")) {
    await client.execute("ALTER TABLE preinscriptions ADD COLUMN consentement_le TEXT");
    console.log("preinscriptions.consentement_le ajoutée.");
  }
}

const url = process.env.TURSO_DATABASE_URL;
if (url) {
  const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  await client.execute(CREATE_ADMIN_TOKENS);
  await client.execute(CREATE_LOGIN_ATTEMPTS);
  await client.execute(CREATE_ATTEMPTS_INDEX);

  const muCols = await columnsOf(client, "merchant_users");
  if (!muCols.includes("failed_attempts")) {
    await client.execute("ALTER TABLE merchant_users ADD COLUMN failed_attempts INTEGER NOT NULL DEFAULT 0");
    console.log("Turso : merchant_users.failed_attempts ajoutée.");
  }
  if (!muCols.includes("locked_until")) {
    await client.execute("ALTER TABLE merchant_users ADD COLUMN locked_until TEXT");
    console.log("Turso : merchant_users.locked_until ajoutée.");
  }

  const payCols = await columnsOf(client, "payments");
  if (!payCols.includes("plan")) {
    await client.execute("ALTER TABLE payments ADD COLUMN plan TEXT NOT NULL DEFAULT 'starter'");
    console.log("Turso : payments.plan ajoutée.");
  }

  await migratePreinscriptions(client);
  console.log("Turso : schéma à jour.");
} else {
  console.warn("TURSO_DATABASE_URL est manquant : migration Turso ignorée.");
}

// Base locale (fallback hors Turso) : même migration si le fichier existe.
const localPath = path.join(process.cwd(), "data", "fideo.db");
if (fs.existsSync(localPath)) {
  const db = new DatabaseSync(localPath);
  db.exec("PRAGMA busy_timeout = 8000;");
  db.exec(CREATE_ADMIN_TOKENS);
  db.exec(CREATE_LOGIN_ATTEMPTS);
  db.exec(CREATE_ATTEMPTS_INDEX);
  const mu = db.prepare("PRAGMA table_info(merchant_users)").all().map((r) => r.name);
  if (!mu.includes("failed_attempts")) db.exec("ALTER TABLE merchant_users ADD COLUMN failed_attempts INTEGER NOT NULL DEFAULT 0");
  if (!mu.includes("locked_until")) db.exec("ALTER TABLE merchant_users ADD COLUMN locked_until TEXT");
  const pay = db.prepare("PRAGMA table_info(payments)").all().map((r) => r.name);
  if (!pay.includes("plan")) db.exec("ALTER TABLE payments ADD COLUMN plan TEXT NOT NULL DEFAULT 'starter'");
  const pre = db.prepare("PRAGMA table_info(preinscriptions)").all().map((r) => r.name);
  if (pre.length > 0) {
    if (!pre.includes("consentement")) db.exec("ALTER TABLE preinscriptions ADD COLUMN consentement INTEGER NOT NULL DEFAULT 0");
    if (!pre.includes("consentement_texte")) db.exec("ALTER TABLE preinscriptions ADD COLUMN consentement_texte TEXT NOT NULL DEFAULT ''");
    if (!pre.includes("consentement_le")) db.exec("ALTER TABLE preinscriptions ADD COLUMN consentement_le TEXT");
  }
  db.close();
  console.log("Base locale : schéma à jour.");
}
