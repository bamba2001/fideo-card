/**
 * Règles métier de fidélité — module isolé et sans dépendance.
 * Toutes les fonctions sont pures : elles reçoivent des données et renvoient un résultat.
 */

export type ProgramType = "stamps" | "points" | "tiers";

export type ProgramParams = {
  /** Nombre de cases de la carte à tampons (stamps / tiers). */
  tampons?: number;
  /** 1 point par tranche de X FCFA (points / tiers). */
  trancheFcfa?: number;
  pointsParTranche?: number;
  /** Tampons ajoutés par passage (défaut 1). */
  tamponsParPassage?: number;
  /** Plafond de validations par client et par jour. */
  plafondJour?: number;
};

export type Reward = {
  id: number;
  seuil: number;
  libelle: string;
  type: "final" | "intermediaire";
  expiration_jours: number | null;
};

export type Tier = "Bronze" | "Argent" | "Or";

export const DEFAULT_PARAMS: Required<ProgramParams> = {
  tampons: 10,
  trancheFcfa: 100,
  pointsParTranche: 1,
  tamponsParPassage: 1,
  plafondJour: 3,
};

/** Convertit les paramètres JSON du programme en valeurs complètes. */
export function resolveParams(raw: unknown): Required<ProgramParams> {
  const p = (raw && typeof raw === "object" ? raw : {}) as ProgramParams;
  const positive = (v: unknown, fallback: number) =>
    typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : fallback;
  return {
    tampons: positive(p.tampons, DEFAULT_PARAMS.tampons),
    trancheFcfa: positive(p.trancheFcfa, DEFAULT_PARAMS.trancheFcfa),
    pointsParTranche: positive(p.pointsParTranche, DEFAULT_PARAMS.pointsParTranche),
    tamponsParPassage: positive(p.tamponsParPassage, DEFAULT_PARAMS.tamponsParPassage),
    plafondJour: positive(p.plafondJour, DEFAULT_PARAMS.plafondJour),
  };
}

/** Valeur gagnée pour un passage : tampons ou points selon le type. */
export function computeGain(
  type: ProgramType,
  paramsRaw: unknown,
  montantFcfa: number,
): number {
  const params = resolveParams(paramsRaw);
  if (type === "stamps") return params.tamponsParPassage;
  if (type === "points" || type === "tiers") {
    const montant = Math.max(0, Math.floor(montantFcfa));
    return Math.floor(montant / params.trancheFcfa) * params.pointsParTranche;
  }
  return 0;
}

/** Seuil de la récompense finale (ou 0 s'il n'y en a pas). */
export function finalThreshold(rewards: Reward[]): number {
  const finals = rewards.filter((r) => r.type === "final");
  if (finals.length === 0) return 0;
  return Math.min(...finals.map((r) => r.seuil));
}

/** La récompense finale est-elle prête ? */
export function rewardReady(solde: number, rewards: Reward[]): boolean {
  const seuil = finalThreshold(rewards);
  return seuil > 0 && solde >= seuil;
}

/** Nombre de passages encore nécessaires (ou points) avant la récompense finale. */
export function remaining(solde: number, rewards: Reward[], type: ProgramType, paramsRaw?: unknown): number {
  const seuil = finalThreshold(rewards);
  if (seuil === 0) return 0;
  const rest = Math.max(0, seuil - solde);
  if (type === "stamps") return rest;
  const step = resolveParams(paramsRaw).pointsParTranche;
  return Math.ceil(rest / Math.max(1, step));
}

/** Palier VIP à partir du total cumulé. */
export function tierFor(total: number): Tier {
  if (total >= 300) return "Or";
  if (total >= 100) return "Argent";
  return "Bronze";
}

/** Avantage associé au palier. */
export function tierPerk(tier: Tier): string {
  if (tier === "Or") return "-10 % permanent";
  if (tier === "Argent") return "Petite récompense offerte";
  return "Carte de fidélité";
}

/** Un client est-il « à risque » (inactif) selon son dernier passage ? */
export function isAtRisk(lastVisit: string | null, inactiveDays: number, now = new Date()): boolean {
  if (!lastVisit) return false;
  const diff = now.getTime() - new Date(lastVisit).getTime();
  return diff > inactiveDays * 24 * 60 * 60 * 1000;
}

/** Nouveau client : inscription il y a moins de N jours. */
export function isNew(createdAt: string, days = 14, now = new Date()): boolean {
  return now.getTime() - new Date(createdAt).getTime() <= days * 24 * 60 * 60 * 1000;
}

/** Proche d'une récompense : à moins de 25 % du seuil restant. */
export function isNearReward(solde: number, rewards: Reward[]): boolean {
  const seuil = finalThreshold(rewards);
  if (seuil === 0) return false;
  const rest = seuil - solde;
  return rest > 0 && rest <= Math.max(1, Math.ceil(seuil * 0.25));
}
