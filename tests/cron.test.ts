import { test } from "node:test";
import assert from "node:assert/strict";
import { isAuthorizedCron } from "../src/lib/cron-auth";

test("cron : refuse sans secret configuré", () => {
  assert.equal(isAuthorizedCron({ authorization: "Bearer abc" }, ""), false);
});

test("cron : accepte le bon jeton Bearer (format Vercel)", () => {
  assert.equal(isAuthorizedCron({ authorization: "Bearer s3cr3t" }, "s3cr3t"), true);
  assert.equal(isAuthorizedCron({ authorization: "Bearer mauvais" }, "s3cr3t"), false);
  assert.equal(isAuthorizedCron({ authorization: "s3cr3t" }, "s3cr3t"), false);
  assert.equal(isAuthorizedCron({ authorization: "Bearer s3cr3t-" }, "s3cr3t"), false);
});

test("cron : accepte l'en-tête x-cron-secret", () => {
  assert.equal(isAuthorizedCron({ cronSecret: "s3cr3t" }, "s3cr3t"), true);
  assert.equal(isAuthorizedCron({ cronSecret: "autre" }, "s3cr3t"), false);
  assert.equal(isAuthorizedCron({}, "s3cr3t"), false);
});
