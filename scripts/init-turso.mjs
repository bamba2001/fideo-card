// Initialise la base Turso (schéma + données de démonstration) à partir de la base
// locale data/fideo.db. Relancer le script réinitialise complètement la base distante.
//
//   node scripts/init-turso.mjs
//
// Les variables TURSO_DATABASE_URL et TURSO_AUTH_TOKEN sont lues dans .env.local
// (ou déjà présentes dans l'environnement).

import { DatabaseSync } from "node:sqlite";
import { createClient } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";

if (!process.argv.includes("--force-demo")) {
  console.error(
    "Ce script supprime TOUTES les tables de la base Turso et les remplace par les données de démo.\n" +
      "Pour confirmer, relancez avec : node scripts/init-turso.mjs --force-demo",
  );
  process.exit(1);
}

const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const url = process.env.TURSO_DATABASE_URL;
if (!url) {
  console.error("TURSO_DATABASE_URL est manquant.");
  process.exit(1);
}
const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });

const localPath = path.join(process.cwd(), "data", "fideo.db");
if (!fs.existsSync(localPath)) {
  console.error("data/fideo.db est introuvable. Lancez l'application une fois en local d'abord.");
  process.exit(1);
}
const src = new DatabaseSync(localPath);

const objects = src
  .prepare(
    `SELECT type, name, sql FROM sqlite_master
     WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%'
     ORDER BY CASE type WHEN 'table' THEN 0 WHEN 'index' THEN 1 ELSE 2 END`,
  )
  .all();

const tables = objects.filter((o) => o.type === "table");
const indexes = objects.filter((o) => o.type === "index");

// Réinitialise les tables existantes
for (const t of [...tables].reverse()) {
  await client.execute(`DROP TABLE IF EXISTS "${t.name}"`);
}

for (const t of tables) {
  await client.execute(t.sql);
}

let total = 0;
for (const t of tables) {
  const rows = src.prepare(`SELECT * FROM "${t.name}"`).all();
  for (const row of rows) {
    const cols = Object.keys(row);
    const sql = `INSERT INTO "${t.name}" (${cols.map((c) => `"${c}"`).join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`;
    await client.execute({ sql, args: cols.map((c) => (row[c] === undefined ? null : row[c])) });
    total++;
  }
}

// Les index après les données (plus rapide)
for (const i of indexes) {
  await client.execute(i.sql);
}

const check = await client.execute("SELECT COUNT(*) AS c FROM merchants");
console.log(`Turso initialisée : ${tables.length} tables, ${total} lignes, ${Number(check.rows[0][0])} commerces.`);
