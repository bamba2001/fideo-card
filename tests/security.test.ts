import { test } from "node:test";
import assert from "node:assert/strict";
import { scryptSync } from "node:crypto";
import {
  clientIp, formatPhone, hashPin, normalizePhone, verifyPin,
  PIN_IP_MAX_FAILURES, PIN_IP_WINDOW_MINUTES, PIN_LOCK_MINUTES, PIN_MAX_ATTEMPTS,
} from "../src/lib/security";

test("normalizePhone accepte les formats sénégalais courants", () => {
  assert.equal(normalizePhone("77 123 45 67"), "+221771234567");
  assert.equal(normalizePhone("771234567"), "+221771234567");
  assert.equal(normalizePhone("+221 78 123 45 67"), "+221781234567");
  assert.equal(normalizePhone("00221761234567"), "+221761234567");
  assert.equal(normalizePhone("70 123 45 67"), "+221701234567");
});

test("normalizePhone refuse les numéros invalides", () => {
  assert.equal(normalizePhone("01 23 45 67 89"), null);
  assert.equal(normalizePhone("77 123 45"), null);
  assert.equal(normalizePhone("7712345678"), null);
  assert.equal(normalizePhone(""), null);
  assert.equal(normalizePhone(12345), null);
});

test("formatPhone", () => {
  assert.equal(formatPhone("+221771234567"), "+221 77 123 45 67");
  assert.equal(formatPhone("+33612345678"), "+33612345678");
});

test("hashPin : nouveau format avec sel aléatoire", () => {
  const a = hashPin("1234");
  const b = hashPin("1234");
  assert.match(a, /^s1\$[0-9a-f]{32}\$[0-9a-f]{64}$/);
  assert.notEqual(a, b);
  assert.equal(verifyPin("1234", a), true);
  assert.equal(verifyPin("0000", a), false);
});

test("verifyPin accepte encore l'ancien hash à sel fixe", () => {
  const legacy = scryptSync("2345", "fideo-pin-salt", 32).toString("hex");
  assert.equal(verifyPin("2345", legacy), true);
  assert.equal(verifyPin("9999", legacy), false);
  assert.equal(verifyPin("1234", null), false);
  assert.equal(verifyPin("1234", "s1$invalide"), false);
});

test("clientIp lit x-forwarded-for puis x-real-ip", () => {
  const req1 = new Request("http://localhost/", { headers: { "x-forwarded-for": "41.1.2.3, 10.0.0.1" } });
  assert.equal(clientIp(req1), "41.1.2.3");
  const req2 = new Request("http://localhost/", { headers: { "x-real-ip": "41.9.9.9" } });
  assert.equal(clientIp(req2), "41.9.9.9");
  const req3 = new Request("http://localhost/");
  assert.equal(clientIp(req3), "unknown");
});

test("politique PIN : 5 essais, blocage 15 min, 15 échecs par IP sur 10 min", () => {
  assert.equal(PIN_MAX_ATTEMPTS, 5);
  assert.equal(PIN_LOCK_MINUTES, 15);
  assert.equal(PIN_IP_MAX_FAILURES, 15);
  assert.equal(PIN_IP_WINDOW_MINUTES, 10);
});
