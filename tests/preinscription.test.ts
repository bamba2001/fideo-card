import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { CONSENT_TEXT, validatePreInscription } from "../src/lib/preinscription";

const base = {
  commerce: "Salon Test",
  metier: "Coiffure / Barbier",
  ville: "Dakar, Médina",
  telephone: "77 123 45 67",
  consentement: "on",
};

function withDelay(extra: Record<string, unknown> = {}) {
  return { ...base, ...extra, t: 1000 };
}
const now = 1000 + 5000;

test("pré-inscription : accepte une demande complète et normalise le numéro en +221", () => {
  const r = validatePreInscription(withDelay(), now);
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.value.telephone, "+221771234567");
    assert.equal(r.value.commerce, "Salon Test");
  }
});

test("pré-inscription : refuse un numéro invalide", () => {
  for (const telephone of ["12345", "77 123 45", "01 23 45 67 89", ""]) {
    const r = validatePreInscription(withDelay({ telephone }), now);
    assert.equal(r.ok, false, `numéro refusé attendu : ${telephone}`);
    if (!r.ok) assert.equal(r.status, 422);
  }
});

test("pré-inscription : consentement obligatoire", () => {
  const r = validatePreInscription(withDelay({ consentement: undefined }), now);
  assert.equal(r.ok, false);
  if (!r.ok) {
    assert.equal(r.status, 422);
    assert.match(r.error, /accepter/i);
  }
  assert.match(CONSENT_TEXT, /WhatsApp/);
});

test("pré-inscription : refuse les robots (piège caché et envoi trop rapide)", () => {
  const bot = validatePreInscription(withDelay({ site: "https://spam.example" }), now);
  assert.equal(bot.ok, false);
  if (!bot.ok) assert.equal(bot.status, 400);

  const tooFast = validatePreInscription({ ...base, t: now - 500 }, now);
  assert.equal(tooFast.ok, false);
  if (!tooFast.ok) assert.equal(tooFast.status, 400);

  const noStamp = validatePreInscription(base, now);
  assert.equal(noStamp.ok, false);
});

test("pré-inscription : refuse un métier inconnu ou un commerce trop court", () => {
  assert.equal(validatePreInscription(withDelay({ metier: "Inconnu" }), now).ok, false);
  assert.equal(validatePreInscription(withDelay({ commerce: "A" }), now).ok, false);
  assert.equal(validatePreInscription(withDelay({ ville: "" }), now).ok, false);
});

test("pages légales : les pages existent et le pied de page contient les liens", () => {
  const root = process.cwd();
  for (const page of ["confidentialite", "conditions", "contact", "mentions-legales"]) {
    assert.equal(
      fs.existsSync(path.join(root, "src", "app", page, "page.tsx")),
      true,
      `page /${page} manquante`,
    );
  }
  const landing = fs.readFileSync(path.join(root, "src", "app", "page.tsx"), "utf8");
  assert.match(landing, /href="\/confidentialite"/);
  assert.match(landing, /href="\/conditions"/);
  assert.match(landing, /href="\/contact"/);
  assert.match(landing, /href="\/mentions-legales"/);
  // Le lien Admin ne doit plus être visible dans le pied de page public.
  assert.equal(landing.includes("/admin/connexion"), false);
  // Formulaire : consentement non pré-coché.
  const form = fs.readFileSync(path.join(root, "src", "components", "PreInscriptionForm.tsx"), "utf8");
  assert.match(form, /type="checkbox"/);
  assert.match(form, /name="consentement"/);
  assert.match(form, /required/);
  assert.equal(/name="consentement"[^>]*defaultChecked/.test(form), false);
  assert.match(form, /href="\/confidentialite"/);
});

test("page admin : indexation interdite", () => {
  const root = process.cwd();
  for (const file of ["src/app/admin/page.tsx", "src/app/admin/connexion/page.tsx"]) {
    const src = fs.readFileSync(path.join(root, file), "utf8");
    assert.match(src, /robots:\s*\{\s*index:\s*false/);
  }
});
