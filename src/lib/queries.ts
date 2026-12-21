import { all, get } from "./db";
import type { Merchant, Program, RewardRow } from "./auth";
import { resolveParams, rewardReady, isNew, isAtRisk, isNearReward, type ProgramType } from "./loyalty";
import type { SegmentKey } from "./templates";
import { todayKey } from "./ui";

export type MemberRow = {
  id: number;
  prenom: string;
  telephone: string;
  date_naissance: string | null;
  solde: number;
  niveau: string;
  created_at: string;
  consentement: number;
  code_parrainage: string;
  parrain_id: number | null;
  visits: number;
  last_visit: string | null;
  total_gain: number;
  total_depense: number;
};

export async function getProgramBundle(merchantId: number) {
  const program = await get<Program>("SELECT * FROM programs WHERE merchant_id = ? ORDER BY id DESC LIMIT 1", merchantId);
  const rewards = program
    ? await all<RewardRow>("SELECT * FROM rewards WHERE program_id = ? ORDER BY seuil ASC", program.id)
    : [];
  return {
    program,
    rewards,
    type: (program?.type ?? "stamps") as ProgramType,
    params: resolveParams(program ? JSON.parse(program.params_json || "{}") : {}),
    design: (program ? JSON.parse(program.design_json || "{}") : {}) as { fond?: string; accent?: string },
  };
}

export function listMemberships(merchantId: number): Promise<MemberRow[]> {
  return all<MemberRow>(
    `SELECT m.id, c.prenom, c.telephone, c.date_naissance, m.solde, m.niveau, m.created_at, m.consentement,
            m.code_parrainage, m.parrain_id,
            (SELECT COUNT(*) FROM visits v WHERE v.membership_id = m.id AND v.statut = 'valid') AS visits,
            (SELECT MAX(v.created_at) FROM visits v WHERE v.membership_id = m.id AND v.statut = 'valid') AS last_visit,
            (SELECT COALESCE(SUM(v.valeur), 0) FROM visits v WHERE v.membership_id = m.id AND v.statut = 'valid') AS total_gain,
            (SELECT COALESCE(SUM(v.montant), 0) FROM visits v WHERE v.membership_id = m.id AND v.statut = 'valid') AS total_depense
     FROM memberships m JOIN customers c ON c.id = m.customer_id
     WHERE m.merchant_id = ?
     ORDER BY (last_visit IS NULL) ASC, last_visit DESC`,
    merchantId,
  );
}

export function segmentsOf(row: MemberRow, rewards: RewardRow[], inactiveJours: number): SegmentKey[] {
  const out: SegmentKey[] = ["tous"];
  if (row.niveau === "Or" || row.niveau === "Argent") out.push("vip");
  if (isNew(row.created_at, 14)) out.push("nouveaux");
  if (isAtRisk(row.last_visit, inactiveJours)) out.push("risque");
  if (isNearReward(row.solde, rewards)) out.push("proches");
  if (row.date_naissance && new Date().getMonth() + 1 === Number(row.date_naissance.slice(5, 7))) out.push("anniversaire");
  return out;
}

export async function membersOfSegment(merchantId: number, segment: SegmentKey, onlyConsenting = false): Promise<MemberRow[]> {
  const merchant = await get<Merchant>("SELECT * FROM merchants WHERE id = ?", merchantId);
  const bundle = await getProgramBundle(merchantId);
  const rows = await listMemberships(merchantId);
  return rows.filter(
    (r) =>
      (!onlyConsenting || r.consentement === 1) &&
      segmentsOf(r, bundle.rewards, merchant?.inactive_jours ?? 30).includes(segment),
  );
}

const DAY_LABELS = ["dim", "lun", "mar", "mer", "jeu", "ven", "sam"];

export async function merchantStats(merchantId: number) {
  const merchant = (await get<Merchant>("SELECT * FROM merchants WHERE id = ?", merchantId))!;
  const bundle = await getProgramBundle(merchantId);
  const members = await listMemberships(merchantId);
  const now = new Date();
  const today = todayKey(now);
  const yesterday = todayKey(new Date(now.getTime() - 86400000));
  const since30 = new Date(now.getTime() - 30 * 86400000).toISOString();
  const since7 = new Date(now.getTime() - 7 * 86400000).toISOString();

  const visits = await all<{
    id: number; membership_id: number; montant: number; valeur: number; statut: string; motif_annulation: string | null;
    created_at: string; prenom: string; telephone: string; staff_nom: string | null;
  }>(
    `SELECT v.id, v.membership_id, v.montant, v.valeur, v.statut, v.motif_annulation, v.created_at, c.prenom, c.telephone,
            u.nom AS staff_nom
     FROM visits v
     JOIN memberships m ON m.id = v.membership_id
     JOIN customers c ON c.id = m.customer_id
     LEFT JOIN merchant_users u ON u.id = v.staff_id
     WHERE m.merchant_id = ? AND v.created_at >= ?
     ORDER BY v.created_at DESC`,
    merchantId, since30,
  );
  const valid = visits.filter((v) => v.statut === "valid");
  const valid7 = valid.filter((v) => v.created_at >= since7);

  const graph = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const key = todayKey(d);
    return {
      key,
      label: DAY_LABELS[d.getDay()],
      count: valid.filter((v) => todayKey(new Date(v.created_at)) === key).length,
    };
  });

  const redemptions = (await get<{ c: number }>(
    `SELECT COUNT(*) AS c FROM reward_redemptions r JOIN memberships m ON m.id = r.membership_id WHERE m.merchant_id = ?`,
    merchantId,
  ))?.c ?? 0;

  const mess = (await get<{ c: number }>("SELECT COUNT(*) AS c FROM messages WHERE merchant_id = ?", merchantId))?.c ?? 0;

  const actifs = members.filter((m) => m.last_visit && m.last_visit >= new Date(now.getTime() - 30 * 86400000).toISOString()).length;
  const avecVisites = members.filter((m) => m.visits > 0).length;
  const retour = members.filter((m) => m.visits >= 2).length;

  return {
    merchant,
    program: bundle.program,
    type: bundle.type,
    params: bundle.params,
    rewards: bundle.rewards,
    passagesJour: valid.filter((v) => todayKey(new Date(v.created_at)) === today).length,
    passagesHier: valid.filter((v) => todayKey(new Date(v.created_at)) === yesterday).length,
    passages7: valid7.length,
    ca7: valid7.reduce((s, v) => s + v.montant, 0),
    ca30: valid.reduce((s, v) => s + v.montant, 0),
    clientsTotal: members.length,
    clientsActifs: actifs,
    nouveaux: members.filter((m) => isNew(m.created_at, 14)).length,
    recompenses: redemptions,
    tauxRetour: avecVisites > 0 ? Math.round((retour / avecVisites) * 100) : 0,
    aRisque: members.filter((m) => isAtRisk(m.last_visit, merchant.inactive_jours)).length,
    prets: members.filter((m) => rewardReady(m.solde, bundle.rewards)).length,
    messages: mess,
    graph,
    recentVisits: visits.slice(0, 8),
    topClients: [...members].sort((a, b) => b.visits - a.visits).slice(0, 5),
    membres: members,
  };
}

export async function clientDetail(merchantId: number, membershipId: number) {
  const member = (await listMemberships(merchantId)).find((m) => m.id === membershipId);
  if (!member) return null;
  const raw = (await get<{ id: number }>("SELECT id FROM memberships WHERE id = ? AND merchant_id = ?", membershipId, merchantId))!;
  const memberBase = (await get<{ program_id: number; created_at: string }>("SELECT program_id, created_at FROM memberships WHERE id = ?", raw.id))!;
  const visits = await all<{
    id: number; montant: number; valeur: number; statut: string; motif_annulation: string | null; note: string;
    created_at: string; staff_nom: string | null; store_nom: string | null;
  }>(
    `SELECT v.id, v.montant, v.valeur, v.statut, v.motif_annulation, v.note, v.created_at, u.nom AS staff_nom, s.nom AS store_nom
     FROM visits v LEFT JOIN merchant_users u ON u.id = v.staff_id LEFT JOIN stores s ON s.id = v.store_id
     WHERE v.membership_id = ? ORDER BY v.created_at DESC LIMIT 100`,
    membershipId,
  );
  const redemptions = await all<{ id: number; libelle: string; created_at: string }>(
    "SELECT id, libelle, created_at FROM reward_redemptions WHERE membership_id = ? ORDER BY created_at DESC",
    membershipId,
  );
  const parrainages = (await get<{ c: number }>(
    "SELECT COUNT(*) AS c FROM referrals WHERE parrain_membership_id = ?",
    membershipId,
  ))?.c ?? 0;
  return { member, program_id: memberBase.program_id, visits, redemptions, parrainages };
}

export async function adminOverview() {
  const merchants = await all<Merchant & { clients: number; passages: number }>(
    `SELECT m.*,
       (SELECT COUNT(*) FROM memberships x WHERE x.merchant_id = m.id) AS clients,
       (SELECT COUNT(*) FROM visits v JOIN memberships x ON x.id = v.membership_id WHERE x.merchant_id = m.id AND v.statut = 'valid') AS passages
     FROM merchants m ORDER BY m.created_at DESC`,
  );
  const preinscriptions = await all<{ id: number; commerce: string; metier: string; telephone: string; ville: string; statut: string; created_at: string }>(
    "SELECT * FROM preinscriptions ORDER BY created_at DESC",
  );
  const messages = await all<{ id: number; telephone: string; contenu: string; statut: string; modele: string; envoye_le: string }>(
    "SELECT * FROM messages ORDER BY id DESC LIMIT 40",
  );
  const pendingPayments = await all<{
    id: number; reference: string; fournisseur: string; montant_fcfa: number; plan: string; created_at: string;
    merchant_id: number; merchant_nom: string;
  }>(
    `SELECT p.id, p.reference, p.fournisseur, p.montant_fcfa, p.plan, p.created_at, p.merchant_id, m.nom AS merchant_nom
     FROM payments p JOIN merchants m ON m.id = p.merchant_id
     WHERE p.statut = 'en_attente' ORDER BY p.created_at DESC LIMIT 50`,
  );
  const totals = {
    merchants: merchants.length,
    clients: merchants.reduce((s, m) => s + m.clients, 0),
    passages: merchants.reduce((s, m) => s + m.passages, 0),
    revenus: merchants.filter((m) => m.plan !== "gratuit" && m.statut === "actif").reduce((s, m) => s + (m.plan === "pro" ? 12000 : 5000), 0),
  };
  return { merchants, preinscriptions, messages, pendingPayments, totals };
}
