import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { AsyncLocalStorage } from "node:async_hooks";
import { createClient, type Client, type InValue, type ResultSet, type Transaction } from "@libsql/client";
import { seed } from "./seed";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT, nom TEXT NOT NULL, telephone TEXT NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS merchants (
  id INTEGER PRIMARY KEY AUTOINCREMENT, nom TEXT NOT NULL, metier TEXT NOT NULL, telephone TEXT NOT NULL,
  ville TEXT NOT NULL DEFAULT 'Dakar', quartier TEXT NOT NULL DEFAULT '', logo_url TEXT,
  couleur_primaire TEXT NOT NULL DEFAULT '#0F5B3A', couleur_secondaire TEXT NOT NULL DEFAULT '#F2B632',
  slug TEXT NOT NULL UNIQUE, plan TEXT NOT NULL DEFAULT 'gratuit', statut TEXT NOT NULL DEFAULT 'actif',
  inactive_jours INTEGER NOT NULL DEFAULT 30, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS merchant_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT, merchant_id INTEGER NOT NULL, nom TEXT NOT NULL, telephone TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'owner', pin_hash TEXT, failed_attempts INTEGER NOT NULL DEFAULT 0, locked_until TEXT,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_mu_tel ON merchant_users(telephone);
CREATE TABLE IF NOT EXISTS stores (
  id INTEGER PRIMARY KEY AUTOINCREMENT, merchant_id INTEGER NOT NULL, nom TEXT NOT NULL, adresse TEXT NOT NULL DEFAULT '',
  quartier TEXT NOT NULL DEFAULT '', ville TEXT NOT NULL DEFAULT 'Dakar', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS programs (
  id INTEGER PRIMARY KEY AUTOINCREMENT, merchant_id INTEGER NOT NULL, type TEXT NOT NULL DEFAULT 'stamps',
  params_json TEXT NOT NULL DEFAULT '{}', design_json TEXT NOT NULL DEFAULT '{}', description TEXT NOT NULL DEFAULT '',
  conditions TEXT NOT NULL DEFAULT '', date_expiration TEXT, actif INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS rewards (
  id INTEGER PRIMARY KEY AUTOINCREMENT, program_id INTEGER NOT NULL, seuil INTEGER NOT NULL, libelle TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'final', expiration_jours INTEGER
);
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT, telephone TEXT NOT NULL UNIQUE, prenom TEXT NOT NULL,
  date_naissance TEXT, langue TEXT NOT NULL DEFAULT 'fr', consentement INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS memberships (
  id INTEGER PRIMARY KEY AUTOINCREMENT, customer_id INTEGER NOT NULL, program_id INTEGER NOT NULL, merchant_id INTEGER NOT NULL,
  solde INTEGER NOT NULL DEFAULT 0, niveau TEXT NOT NULL DEFAULT 'Bronze', consentement INTEGER NOT NULL DEFAULT 1,
  code_parrainage TEXT NOT NULL UNIQUE, parrain_id INTEGER, created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_mem_merchant ON memberships(merchant_id);
CREATE TABLE IF NOT EXISTS visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT, membership_id INTEGER NOT NULL, store_id INTEGER, staff_id INTEGER,
  montant INTEGER NOT NULL DEFAULT 0, valeur INTEGER NOT NULL DEFAULT 0, statut TEXT NOT NULL DEFAULT 'valid',
  motif_annulation TEXT, idempotency_key TEXT, note TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_visits_mem ON visits(membership_id);
CREATE TABLE IF NOT EXISTS reward_redemptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, membership_id INTEGER NOT NULL, reward_id INTEGER, staff_id INTEGER,
  libelle TEXT NOT NULL DEFAULT '', statut TEXT NOT NULL DEFAULT 'utilisee', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS campaigns (
  id INTEGER PRIMARY KEY AUTOINCREMENT, merchant_id INTEGER NOT NULL, nom TEXT NOT NULL DEFAULT '', segment TEXT NOT NULL,
  canal TEXT NOT NULL DEFAULT 'whatsapp', message TEXT NOT NULL, planifie_le TEXT, statut TEXT NOT NULL DEFAULT 'brouillon',
  nb_envoyes INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT, customer_id INTEGER, merchant_id INTEGER, canal TEXT NOT NULL DEFAULT 'whatsapp',
  modele TEXT NOT NULL DEFAULT '', contenu TEXT NOT NULL, telephone TEXT NOT NULL DEFAULT '', statut TEXT NOT NULL DEFAULT 'simule',
  cout INTEGER NOT NULL DEFAULT 0, envoye_le TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS referrals (
  id INTEGER PRIMARY KEY AUTOINCREMENT, merchant_id INTEGER NOT NULL, parrain_membership_id INTEGER NOT NULL,
  filleul_membership_id INTEGER NOT NULL, statut TEXT NOT NULL DEFAULT 'recompense', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS gift_cards (
  id INTEGER PRIMARY KEY AUTOINCREMENT, merchant_id INTEGER NOT NULL, code TEXT NOT NULL UNIQUE, valeur INTEGER NOT NULL,
  solde INTEGER NOT NULL, beneficiaire_telephone TEXT NOT NULL DEFAULT '', acheteur_nom TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '', statut TEXT NOT NULL DEFAULT 'active', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, merchant_id INTEGER NOT NULL UNIQUE, plan TEXT NOT NULL DEFAULT 'gratuit',
  statut TEXT NOT NULL DEFAULT 'actif', periode TEXT NOT NULL DEFAULT 'mensuel', prochain_paiement TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT, merchant_id INTEGER NOT NULL, fournisseur TEXT NOT NULL, reference TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'starter', montant_fcfa INTEGER NOT NULL, statut TEXT NOT NULL DEFAULT 'en_attente', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT, merchant_id INTEGER, acteur TEXT NOT NULL, action TEXT NOT NULL,
  entite TEXT NOT NULL DEFAULT '', details TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS otp_codes (
  id INTEGER PRIMARY KEY AUTOINCREMENT, telephone TEXT NOT NULL, code TEXT NOT NULL, but TEXT NOT NULL,
  expires_at TEXT NOT NULL, tentatives INTEGER NOT NULL DEFAULT 0, used INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS preinscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, commerce TEXT NOT NULL, metier TEXT NOT NULL, telephone TEXT NOT NULL,
  ville TEXT NOT NULL, statut TEXT NOT NULL DEFAULT 'nouveau', created_at TEXT NOT NULL,
  consentement INTEGER NOT NULL DEFAULT 0, consentement_texte TEXT NOT NULL DEFAULT '', consentement_le TEXT
);
CREATE TABLE IF NOT EXISTS wheel_prizes (
  id INTEGER PRIMARY KEY AUTOINCREMENT, merchant_id INTEGER NOT NULL, libelle TEXT NOT NULL, probabilite INTEGER NOT NULL DEFAULT 10,
  stock INTEGER, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS wheel_spins (
  id INTEGER PRIMARY KEY AUTOINCREMENT, membership_id INTEGER NOT NULL, prize_id INTEGER, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS offers (
  id INTEGER PRIMARY KEY AUTOINCREMENT, merchant_id INTEGER NOT NULL, titre TEXT NOT NULL, texte TEXT NOT NULL DEFAULT '',
  actif INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_login_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT, admin_id INTEGER NOT NULL, token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL, used INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS login_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT, ip TEXT NOT NULL, telephone TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_attempts_ip ON login_attempts(ip, created_at);
`;

function open(): DatabaseSync {
  const dir = path.join(process.cwd(), "data");
  fs.mkdirSync(dir, { recursive: true });
  const d = new DatabaseSync(path.join(dir, "fideo.db"));
  d.exec("PRAGMA busy_timeout = 8000;");
  try {
    const mode = d.prepare("PRAGMA journal_mode").get() as { journal_mode?: string } | undefined;
    if (mode?.journal_mode !== "wal") d.exec("PRAGMA journal_mode = WAL;");
  } catch {
    // un autre processus utilise déjà la base
  }
  d.exec("PRAGMA foreign_keys = ON;");
  d.exec(SCHEMA);
  try {
    seed(d);
  } catch (err) {
    console.error("[seed]", err);
  }
  return d;
}

type Store = {
  __fideoDb?: DatabaseSync;
  __fideoTurso?: Client;
};
const store = globalThis as unknown as Store;

/** Base distante Turso (production et développement quand TURSO_DATABASE_URL est défini). */
const REMOTE_URL = process.env.TURSO_DATABASE_URL;
const REMOTE_TOKEN = process.env.TURSO_AUTH_TOKEN;

function remote(): Client {
  if (!store.__fideoTurso) {
    store.__fideoTurso = createClient({ url: REMOTE_URL as string, authToken: REMOTE_TOKEN });
  }
  return store.__fideoTurso;
}

/** Base SQLite locale (fichier data/fideo.db), utilisée sans Turso. */
export const db: DatabaseSync = REMOTE_URL
  ? (undefined as unknown as DatabaseSync)
  : (store.__fideoDb ?? (store.__fideoDb = open()));

/** Transaction Turso en cours pour le contexte asynchrone courant. */
const txStore = new AsyncLocalStorage<Transaction>();

function executor(): Pick<Client, "execute"> {
  return txStore.getStore() ?? remote();
}

function rowsToObjects<T>(res: ResultSet): T[] {
  return res.rows.map((row) => {
    const out: Record<string, unknown> = {};
    res.columns.forEach((col, i) => {
      out[col] = (row as unknown as unknown[])[i];
    });
    return out as T;
  });
}

export async function all<T = Record<string, unknown>>(sql: string, ...params: unknown[]): Promise<T[]> {
  if (REMOTE_URL) {
    const res = await executor().execute({ sql, args: params as InValue[] });
    return rowsToObjects<T>(res);
  }
  // node:sqlite renvoie des objets sans prototype : on les copie en objets simples
  // pour pouvoir les transmettre aux composants clients.
  const rows = db.prepare(sql).all(...params) as Record<string, unknown>[];
  return rows.map((r) => ({ ...r })) as T[];
}

export async function get<T = Record<string, unknown>>(sql: string, ...params: unknown[]): Promise<T | undefined> {
  if (REMOTE_URL) {
    const rows = await all<T>(sql, ...params);
    return rows[0];
  }
  const row = db.prepare(sql).get(...params) as Record<string, unknown> | undefined;
  return row ? ({ ...row } as T) : undefined;
}

export async function run(sql: string, ...params: unknown[]): Promise<{ changes: number; lastInsertRowid: number }> {
  if (REMOTE_URL) {
    const res = await executor().execute({ sql, args: params as InValue[] });
    return { changes: Number(res.rowsAffected ?? 0), lastInsertRowid: Number(res.lastInsertRowid ?? 0) };
  }
  const r = db.prepare(sql).run(...params);
  return { changes: Number(r.changes), lastInsertRowid: Number(r.lastInsertRowid) };
}

export async function tx<T>(fn: () => Promise<T> | T): Promise<T> {
  if (REMOTE_URL) {
    // Turso en HTTP : chaque requête est indépendante, on utilise donc une
    // transaction interactive et on route les requêtes du callback dedans.
    if (txStore.getStore()) return fn();
    const t = await remote().transaction("write");
    try {
      const out = await txStore.run(t, fn);
      await t.commit();
      return out;
    } catch (err) {
      await t.rollback().catch(() => undefined);
      throw err;
    }
  }
  db.exec("BEGIN");
  try {
    const out = await fn();
    db.exec("COMMIT");
    return out;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function now(): string {
  return new Date().toISOString();
}
