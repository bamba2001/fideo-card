import { test } from "node:test";
import assert from "node:assert/strict";
import { buildWhatsAppPayload } from "../src/lib/messaging";

const KEYS = ["WHATSAPP_OTP_TEMPLATE", "WHATSAPP_NOTIF_TEMPLATE", "WHATSAPP_TEMPLATE_LANG"] as const;
function withEnv(values: Partial<Record<(typeof KEYS)[number], string>>, fn: () => void) {
  const saved = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));
  for (const k of KEYS) process.env[k] = values[k] ?? "";
  try {
    fn();
  } finally {
    for (const k of KEYS) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  }
}

test("WhatsApp sans modèle : texte libre, numéro sans +", () => {
  withEnv({}, () => {
    const p = buildWhatsAppPayload({ to: "+221771234567", body: "Bonjour" });
    assert.equal(p.messaging_product, "whatsapp");
    assert.equal(p.to, "221771234567");
    assert.equal(p.type, "text");
    assert.deepEqual(p.text, { body: "Bonjour" });
  });
});

test("WhatsApp OTP : modèle avec le code en paramètre {{1}}", () => {
  withEnv({ WHATSAPP_OTP_TEMPLATE: "fideo_otp", WHATSAPP_TEMPLATE_LANG: "fr" }, () => {
    const p = buildWhatsAppPayload({
      to: "+221771234567", body: "Fidéo Card : votre code est 123456.", modele: "otp", templateParams: ["123456"],
    });
    assert.equal(p.type, "template");
    assert.deepEqual(p.template, {
      name: "fideo_otp",
      language: { code: "fr" },
      components: [{ type: "body", parameters: [{ type: "text", text: "123456" }] }],
    });
  });
});

test("WhatsApp notification : modèle avec le texte du message en paramètre", () => {
  withEnv({ WHATSAPP_NOTIF_TEMPLATE: "fideo_notification", WHATSAPP_TEMPLATE_LANG: "fr" }, () => {
    const p = buildWhatsAppPayload({ to: "+221771234567", body: "+1 passage chez Salon Awa !", modele: "passage" });
    assert.equal(p.type, "template");
    assert.deepEqual(p.template, {
      name: "fideo_notification",
      language: { code: "fr" },
      components: [{ type: "body", parameters: [{ type: "text", text: "+1 passage chez Salon Awa !" }] }],
    });
  });
});
