import { test } from "node:test";
import assert from "node:assert/strict";
import { qrToken, verifyQrToken } from "../src/lib/qr";
import { planKeyOf, planOf } from "../src/lib/plans";
import { canCancelVisit, fcfa, num, phoneFr, timeAgo, todayKey, waLink, withinLastDays } from "../src/lib/ui";

test("QR : jeton dynamique par minute", () => {
  const current = qrToken(7);
  assert.match(current, /^FIDEO:7:\d+$/);
  assert.deepEqual(verifyQrToken(current), { membershipId: 7 });
  const win = Math.floor(Date.now() / 60000);
  assert.equal(verifyQrToken(qrToken(3, win - 5)), null);
  assert.equal(verifyQrToken("n'importe quoi"), null);
  assert.equal(verifyQrToken("FIDEO:abc:123"), null);
});

test("plans : lecture et normalisation", () => {
  assert.equal(planOf("pro").prix, 12000);
  assert.equal(planOf("starter").campagnes, true);
  assert.equal(planOf("gratuit").roue, false);
  assert.equal(planOf("inconnu").nom, "Gratuit");
  assert.equal(planKeyOf("starter"), "starter");
  assert.equal(planKeyOf("pro"), "pro");
  assert.equal(planKeyOf("autre"), "gratuit");
});

test("ui : formatage et dates", () => {
  assert.equal(fcfa(5000).replace(/\u202f|\u00a0/g, " "), "5 000 FCFA");
  assert.equal(num(12000).replace(/\u202f|\u00a0/g, " "), "12 000");
  assert.equal(phoneFr("+221771234567"), "+221 77 123 45 67");
  assert.equal(timeAgo(null), "jamais");
  assert.equal(todayKey(new Date(2026, 0, 5)), "2026-01-05");
  assert.equal(waLink("+221771234567", "Bonjour").startsWith("https://wa.me/221771234567?text=Bonjour"), true);
});

test("ui : fenêtre d'annulation d'un passage (10 minutes)", () => {
  const now = new Date();
  assert.equal(withinLastDays(null, 7), true);
  assert.equal(canCancelVisit("valid", now.toISOString()), true);
  assert.equal(canCancelVisit("cancelled", now.toISOString()), false);
  assert.equal(canCancelVisit("valid", new Date(now.getTime() - 11 * 60000).toISOString()), false);
});
