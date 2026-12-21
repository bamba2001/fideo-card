import { test } from "node:test";
import assert from "node:assert/strict";
import {
  computeGain, finalThreshold, isAtRisk, isNearReward, isNew, remaining, resolveParams,
  rewardReady, tierFor, tierPerk, type Reward,
} from "../src/lib/loyalty";

const rewards: Reward[] = [
  { id: 1, seuil: 5, libelle: "Boisson offerte", type: "intermediaire", expiration_jours: null },
  { id: 2, seuil: 10, libelle: "Coupe offerte", type: "final", expiration_jours: 60 },
];

test("resolveParams complète les valeurs manquantes ou invalides", () => {
  assert.deepEqual(resolveParams(undefined), {
    tampons: 10, trancheFcfa: 100, pointsParTranche: 1, tamponsParPassage: 1, plafondJour: 3,
  });
  const p = resolveParams({ tampons: 12, trancheFcfa: -5, pointsParTranche: 2.9 });
  assert.equal(p.tampons, 12);
  assert.equal(p.trancheFcfa, 100);
  assert.equal(p.pointsParTranche, 2);
});

test("computeGain : tampons et points", () => {
  assert.equal(computeGain("stamps", {}, 0), 1);
  assert.equal(computeGain("stamps", { tamponsParPassage: 2 }, 5000), 2);
  assert.equal(computeGain("points", { trancheFcfa: 100, pointsParTranche: 1 }, 250), 2);
  assert.equal(computeGain("points", { trancheFcfa: 500, pointsParTranche: 3 }, 1200), 6);
  assert.equal(computeGain("points", {}, 50), 0);
  assert.equal(computeGain("tiers", { trancheFcfa: 100, pointsParTranche: 1 }, -100), 0);
});

test("seuil final, récompense prête et reste à gagner", () => {
  assert.equal(finalThreshold(rewards), 10);
  assert.equal(finalThreshold([]), 0);
  assert.equal(rewardReady(9, rewards), false);
  assert.equal(rewardReady(10, rewards), true);
  assert.equal(rewardReady(50, []), false);
  assert.equal(remaining(7, rewards, "stamps"), 3);
  assert.equal(remaining(12, rewards, "stamps"), 0);
  assert.equal(remaining(3, rewards, "points", { pointsParTranche: 2 }), 4);
});

test("paliers VIP", () => {
  assert.equal(tierFor(0), "Bronze");
  assert.equal(tierFor(99), "Bronze");
  assert.equal(tierFor(100), "Argent");
  assert.equal(tierFor(299), "Argent");
  assert.equal(tierFor(300), "Or");
  assert.equal(tierPerk("Or"), "-10 % permanent");
  assert.notEqual(tierPerk("Bronze"), tierPerk("Argent"));
});

test("client à risque, nouveau client, proche récompense", () => {
  const now = new Date("2026-06-15T12:00:00.000Z");
  const daysAgo = (n: number) => new Date(now.getTime() - n * 86400000).toISOString();
  assert.equal(isAtRisk(null, 30, now), false);
  assert.equal(isAtRisk(daysAgo(31), 30, now), true);
  assert.equal(isAtRisk(daysAgo(29), 30, now), false);
  assert.equal(isNew(daysAgo(10), 14, now), true);
  assert.equal(isNew(daysAgo(15), 14, now), false);
  assert.equal(isNearReward(8, rewards), true);
  assert.equal(isNearReward(5, rewards), false);
  assert.equal(isNearReward(10, rewards), false);
  assert.equal(isNearReward(8, []), false);
});
