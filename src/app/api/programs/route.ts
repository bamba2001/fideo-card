import { fail, int, ok, readJson, str } from "@/lib/api";
import { audit, getActiveMerchantSession, type Program } from "@/lib/auth";
import { get, run, tx } from "@/lib/db";

type RewardInput = { seuil?: unknown; libelle?: unknown; type?: unknown; expiration_jours?: unknown };

export async function PATCH(req: Request) {
  const s = await getActiveMerchantSession();
  if (!s.ok) return fail(s.error, s.status);
  if (s.session.role === "merchant" && s.session.staffRole !== "owner") {
    return fail("Seul le propriétaire peut modifier la carte.", 403);
  }
  const { merchant } = s;
  const body = await readJson(req);

  const type = body.type === "points" ? "points" : "stamps";
  const description = str(body.description, 200);
  const conditions = str(body.conditions, 300);
  const dateExpiration = str(body.date_expiration, 10) || null;
  const fond = /^#[0-9a-fA-F]{6}$/.test(str(body.fond, 7)) ? str(body.fond, 7) : merchant.couleur_primaire;
  const accent = /^#[0-9a-fA-F]{6}$/.test(str(body.accent, 7)) ? str(body.accent, 7) : merchant.couleur_secondaire;

  const rawRewards = Array.isArray(body.rewards) ? (body.rewards as RewardInput[]) : [];
  const rewards = rawRewards
    .map((r) => ({
      seuil: int(r.seuil, 0),
      libelle: str(r.libelle, 80),
      type: r.type === "intermediaire" ? ("intermediaire" as const) : ("final" as const),
      expiration_jours: r.expiration_jours ? int(r.expiration_jours, 0) || null : null,
    }))
    .filter((r) => r.libelle.length >= 2);
  if (rewards.length === 0) return fail("Ajoutez au moins une récompense.", 422);
  if (rewards.length > 4) return fail("4 récompenses au maximum.", 422);
  if (!rewards.some((r) => r.type === "final")) return fail("Une récompense finale est obligatoire.", 422);
  const maxSeuil = type === "stamps" ? 30 : 100000;
  for (const r of rewards) {
    if (r.seuil < 1 || r.seuil > maxSeuil) {
      return fail(type === "stamps" ? "Chaque seuil doit être entre 1 et 30 tampons." : "Chaque seuil doit être un nombre de points valide.", 422);
    }
  }

  const rawParams = (body.params && typeof body.params === "object" ? body.params : {}) as Record<string, unknown>;
  const params =
    type === "stamps"
      ? {
          tampons: Math.min(30, Math.max(int(rawParams.tampons, 10), ...rewards.map((r) => r.seuil))),
          plafondJour: Math.min(10, Math.max(1, int(rawParams.plafondJour, 2))),
        }
      : {
          trancheFcfa: Math.min(100000, Math.max(50, int(rawParams.trancheFcfa, 100))),
          pointsParTranche: Math.min(100, Math.max(1, int(rawParams.pointsParTranche, 1))),
          plafondJour: Math.min(10, Math.max(1, int(rawParams.plafondJour, 3))),
        };

  const program = await get<Program>("SELECT * FROM programs WHERE merchant_id = ? ORDER BY id DESC LIMIT 1", merchant.id);
  if (!program) return fail("Programme introuvable.", 404);

  await tx(async () => {
    await run(
      `UPDATE programs SET type = ?, params_json = ?, design_json = ?, description = ?, conditions = ?, date_expiration = ?, actif = 1 WHERE id = ?`,
      type, JSON.stringify(params), JSON.stringify({ fond, accent }), description, conditions, dateExpiration, program.id,
    );
    await run("DELETE FROM rewards WHERE program_id = ?", program.id);
    for (const r of rewards) {
      await run("INSERT INTO rewards (program_id, seuil, libelle, type, expiration_jours) VALUES (?, ?, ?, ?, ?)",
        program.id, r.seuil, r.libelle, r.type, r.type === "final" ? (r.expiration_jours ?? 60) : r.expiration_jours);
    }
    await run("UPDATE merchants SET couleur_primaire = ?, couleur_secondaire = ? WHERE id = ?", fond, accent, merchant.id);
  });

  await audit(merchant.id, s.user.nom, "modification_carte", "program", { type, rewards: rewards.length });
  return ok({ message: "Carte enregistrée." });
}
