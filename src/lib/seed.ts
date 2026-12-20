import type { DatabaseSync } from "node:sqlite";
import { scryptSync } from "node:crypto";
import { templateForMetier } from "./templates";
import { tierFor } from "./loyalty";

function hashPin(pin: string): string {
  return scryptSync(pin, "fideo-pin-salt", 32).toString("hex");
}

type Ins = (sql: string, ...p: unknown[]) => number;

type SeedCustomer = {
  prenom: string;
  tel: string;
  visits: number;
  lastDaysAgo: number;
  ready?: boolean;
  birth?: string;
  consent?: boolean;
  createdDaysAgo?: number;
  prix?: number;
  parrainTel?: string;
};

function iso(daysAgo: number, hour = 11, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function seed(db: DatabaseSync): void {
  db.exec("BEGIN IMMEDIATE");
  try {
    const count = db.prepare("SELECT COUNT(*) AS c FROM merchants").get() as { c: number };
    if (count.c > 0) {
      db.exec("COMMIT");
      return;
    }
    runSeed(db);
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

function runSeed(db: DatabaseSync): void {
  const ins: Ins = (sql, ...p) => Number(db.prepare(sql).run(...p).lastInsertRowid);

  /* ---------------- Admin ---------------- */
  ins("INSERT INTO admins (nom, telephone) VALUES (?, ?)", "Aminata Fidéo (admin)", "+221770000001");

  /* ---------------- Création d'un commerce ---------------- */
  function createMerchant(o: {
    nom: string; metier: string; tel: string; ville: string; quartier: string; slug: string; plan: string;
    ownerNom: string; ownerTel: string; pin: string; staff?: { nom: string; tel: string; pin: string };
    createdDaysAgo: number; inactiveJours?: number;
  }) {
    const tpl = templateForMetier(o.metier);
    const mid = ins(
      `INSERT INTO merchants (nom, metier, telephone, ville, quartier, couleur_primaire, couleur_secondaire, slug, plan, statut, inactive_jours, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'actif', ?, ?)`,
      o.nom, o.metier, o.ownerTel, o.ville, o.quartier, tpl.couleurPrimaire, tpl.couleurSecondaire, o.slug, o.plan,
      o.inactiveJours ?? 30, iso(o.createdDaysAgo),
    );
    const ownerId = ins(
      "INSERT INTO merchant_users (merchant_id, nom, telephone, role, pin_hash, created_at) VALUES (?, ?, ?, 'owner', ?, ?)",
      mid, o.ownerNom, o.ownerTel, hashPin(o.pin), iso(o.createdDaysAgo),
    );
    const staffIds = [ownerId];
    if (o.staff) {
      staffIds.push(
        ins(
          "INSERT INTO merchant_users (merchant_id, nom, telephone, role, pin_hash, created_at) VALUES (?, ?, ?, 'staff', ?, ?)",
          mid, o.staff.nom, o.staff.tel, hashPin(o.staff.pin), iso(o.createdDaysAgo),
        ),
      );
    }
    const storeId = ins(
      "INSERT INTO stores (merchant_id, nom, adresse, quartier, ville, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      mid, o.nom, o.quartier, o.quartier, o.ville, iso(o.createdDaysAgo),
    );
    const programId = ins(
      `INSERT INTO programs (merchant_id, type, params_json, design_json, description, conditions, actif, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 1, ?)`,
      mid, tpl.type, JSON.stringify(tpl.params), JSON.stringify({ fond: tpl.couleurPrimaire, accent: tpl.couleurSecondaire }),
      `Programme de fidélité ${o.nom}`, "Valable sur présentation de la carte.", iso(o.createdDaysAgo),
    );
    for (const r of tpl.rewards) {
      ins("INSERT INTO rewards (program_id, seuil, libelle, type, expiration_jours) VALUES (?, ?, ?, ?, ?)",
        programId, r.seuil, r.libelle, r.type, r.type === "final" ? 60 : null);
    }
    ins(
      "INSERT INTO subscriptions (merchant_id, plan, statut, periode, prochain_paiement, created_at) VALUES (?, ?, 'actif', 'mensuel', ?, ?)",
      mid, o.plan, o.plan === "gratuit" ? null : iso(-27), iso(o.createdDaysAgo),
    );
    return { mid, ownerId, staffIds, storeId, programId, tpl };
  }

  /* ---------------- Clients et passages ---------------- */
  function seedCustomers(o: {
    mid: number; programId: number; type: "stamps" | "points"; tampons: number;
    trancheFcfa: number; pointsParTranche: number; finalRewardId: number | null; finalSeuil: number;
    storeId: number; staffIds: number[]; customers: SeedCustomer[]; baseDate: number;
  }) {
    const created: { membershipId: number; tel: string; programId: number; type: string; tampons: number }[] = [];
    for (const c of o.customers) {
      const step = o.type === "points" ? 3 : 4;
      const firstVisitDay = c.lastDaysAgo + Math.max(0, c.visits - 1) * step;
      const createdDays = c.createdDaysAgo ?? Math.min(o.baseDate, firstVisitDay + 1);
      ins(
        "INSERT INTO customers (telephone, prenom, date_naissance, langue, consentement, created_at) VALUES (?, ?, ?, 'fr', ?, ?)",
        c.tel, c.prenom, c.birth ?? null, c.consent === false ? 0 : 1, iso(createdDays, 9),
      );
      const customerId = Number((db.prepare("SELECT id FROM customers WHERE telephone = ?").get(c.tel) as { id: number }).id);
      const code = ("FID" + c.prenom.slice(0, 3) + c.tel.slice(-4)).toUpperCase().replace(/[^A-Z0-9]/g, "");
      const membershipId = ins(
        `INSERT INTO memberships (customer_id, program_id, merchant_id, solde, niveau, consentement, code_parrainage, created_at)
         VALUES (?, ?, ?, 0, 'Bronze', ?, ?, ?)`,
        customerId, o.programId, o.mid, c.consent === false ? 0 : 1, code, iso(createdDays, 9, 30),
      );
      created.push({ membershipId, tel: c.tel, programId: o.programId, type: o.type, tampons: o.tampons });

      let solde = 0;
      let total = 0;
      for (let i = 0; i < c.visits; i++) {
        const dayAgo = c.lastDaysAgo + (c.visits - 1 - i) * step;
        const date = iso(Math.max(0, dayAgo), 9 + (i % 9), (i * 17) % 60);
        const montant = o.type === "points" ? (c.prix ?? 2000) + (i % 4) * 500 : (c.prix ?? 4000);
        const gain = o.type === "stamps" ? 1 : Math.floor(montant / o.trancheFcfa) * o.pointsParTranche;
        const staffId = o.staffIds[i % o.staffIds.length];
        ins(
          `INSERT INTO visits (membership_id, store_id, staff_id, montant, valeur, statut, note, created_at)
           VALUES (?, ?, ?, ?, ?, 'valid', '', ?)`,
          membershipId, o.storeId, staffId, montant, gain, date,
        );
        solde += gain;
        total += gain;
        const isLast = i === c.visits - 1;
        if (solde >= o.finalSeuil && o.finalRewardId) {
          if (isLast && c.ready) {
            solde = o.finalSeuil;
          } else {
            ins(
              "INSERT INTO reward_redemptions (membership_id, reward_id, staff_id, libelle, created_at) VALUES (?, ?, ?, ?, ?)",
              membershipId, o.finalRewardId, staffId, "Récompense utilisée", date,
            );
            solde = 0;
          }
        }
      }
      db.prepare("UPDATE memberships SET solde = ?, niveau = ? WHERE id = ?").run(solde, tierFor(total), membershipId);
    }
    // Parrainage
    for (const c of o.customers) {
      if (!c.parrainTel) continue;
      const filleul = created.find((x) => x.tel === c.tel);
      const parrain = created.find((x) => x.tel === c.parrainTel);
      if (!filleul || !parrain) continue;
      ins(
        "INSERT INTO referrals (merchant_id, parrain_membership_id, filleul_membership_id, statut, created_at) VALUES (?, ?, ?, 'recompense', ?)",
        o.mid, parrain.membershipId, filleul.membershipId, iso(c.lastDaysAgo),
      );
    }
    return created;
  }

  /* ================================================================== */
  /* 1. Salon Awa Coiffure — commerce démo principal (plan Pro, Dakar)   */
  /* ================================================================== */
  const awa = createMerchant({
    nom: "Salon Awa Coiffure", metier: "Coiffure / Barbier", tel: "+221771234567", ville: "Dakar", quartier: "Médina",
    slug: "salon-awa-coiffure", plan: "pro", ownerNom: "Awa Ndiaye", ownerTel: "+221771234567", pin: "1234",
    staff: { nom: "Fatou Sarr", tel: "+221771234568", pin: "2345" }, createdDaysAgo: 190,
  });
  const awaRewards = db.prepare("SELECT id, seuil, type FROM rewards WHERE program_id = ? ORDER BY seuil").all(awa.programId) as { id: number; seuil: number; type: string }[];
  const awaFinal = awaRewards.find((r) => r.type === "final")!;
  ins("INSERT INTO offers (merchant_id, titre, texte, actif, created_at) VALUES (?, ?, ?, 1, ?)",
    awa.mid, "Tabaski : -10 % sur les tresses", "Jusqu'au 20, vos tresses à -10 % sur présentation de votre carte.", iso(5));
  ins("INSERT INTO offers (merchant_id, titre, texte, actif, created_at) VALUES (?, ?, ?, 1, ?)",
    awa.mid, "Parrainez une amie", "1 tampon bonus pour vous et pour elle dès son inscription.", iso(20));
  for (const [libelle, prob] of [["Café ou thé offert", 35], ["Un tampon bonus", 30], ["Soin des mains offert", 20], ["Coupe gratuite", 15]] as [string, number][]) {
    ins("INSERT INTO wheel_prizes (merchant_id, libelle, probabilite, stock, created_at) VALUES (?, ?, ?, 50, ?)", awa.mid, libelle, prob, iso(30));
  }
  const aw = (n: number) => `+22177${String(n).padStart(7, "0")}`;
  seedCustomers({
    mid: awa.mid, programId: awa.programId, type: "stamps", tampons: 10, trancheFcfa: 100, pointsParTranche: 1,
    finalRewardId: awaFinal.id, finalSeuil: awaFinal.seuil, storeId: awa.storeId, staffIds: awa.staffIds, baseDate: 190,
    customers: [
      { prenom: "Awa", tel: aw(101), visits: 42, lastDaysAgo: 1, birth: "1990-12-22" },
      { prenom: "Moussa", tel: aw(102), visits: 28, lastDaysAgo: 2 },
      { prenom: "Astou", tel: aw(103), visits: 19, lastDaysAgo: 3 },
      { prenom: "Cheikh", tel: aw(104), visits: 15, lastDaysAgo: 1 },
      { prenom: "Coumba", tel: aw(105), visits: 13, lastDaysAgo: 5, birth: "1994-01-06" },
      { prenom: "Ibrahima", tel: aw(106), visits: 6, lastDaysAgo: 46, birth: "1988-03-14" },
      { prenom: "Mariama", tel: aw(107), visits: 8, lastDaysAgo: 63 },
      { prenom: "Ousmane", tel: aw(108), visits: 4, lastDaysAgo: 39 },
      { prenom: "Khady", tel: aw(109), visits: 12, lastDaysAgo: 92 },
      { prenom: "Pape", tel: aw(110), visits: 9, lastDaysAgo: 2, parrainTel: aw(111) },
      { prenom: "Fatou", tel: aw(111), visits: 20, lastDaysAgo: 4, ready: true, birth: "1996-12-28" },
      { prenom: "Nadia", tel: aw(112), visits: 1, lastDaysAgo: 3, createdDaysAgo: 4 },
      { prenom: "Serigne", tel: aw(113), visits: 2, lastDaysAgo: 8, createdDaysAgo: 10 },
      { prenom: "Modou", tel: aw(114), visits: 2, lastDaysAgo: 1, createdDaysAgo: 12, parrainTel: aw(101) },
      { prenom: "Rokhaya", tel: aw(115), visits: 3, lastDaysAgo: 16 },
      { prenom: "Ndèye", tel: aw(116), visits: 7, lastDaysAgo: 12 },
      { prenom: "Abdoulaye", tel: aw(117), visits: 5, lastDaysAgo: 7 },
      { prenom: "Bineta", tel: aw(118), visits: 8, lastDaysAgo: 21 },
      { prenom: "Sokhna", tel: aw(119), visits: 11, lastDaysAgo: 18 },
      { prenom: "Alioune", tel: aw(120), visits: 6, lastDaysAgo: 33 },
      { prenom: "Yacine", tel: aw(121), visits: 9, lastDaysAgo: 9 },
      { prenom: "Mamadou", tel: aw(122), visits: 14, lastDaysAgo: 6 },
      { prenom: "Aïda", tel: aw(123), visits: 4, lastDaysAgo: 55 },
      { prenom: "Pape Moussa", tel: aw(124), visits: 3, lastDaysAgo: 70 },
      { prenom: "Adama", tel: aw(125), visits: 2, lastDaysAgo: 14, createdDaysAgo: 30 },
      { prenom: "Ndeye Fatou", tel: aw(126), visits: 6, lastDaysAgo: 10 },
      { prenom: "Saliou", tel: aw(127), visits: 10, lastDaysAgo: 8 },
      { prenom: "Marième", tel: aw(128), visits: 5, lastDaysAgo: 95 },
    ],
  });
  ins("INSERT INTO campaigns (merchant_id, nom, segment, canal, message, statut, nb_envoyes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    awa.mid, "Relance clients inactifs", "risque", "whatsapp",
    "Ça fait un moment, {prenom} ! Passez chez Salon Awa Coiffure, -10 % sur votre prochaine visite vous attend.",
    "envoye", 8, iso(12));
  ins("INSERT INTO campaigns (merchant_id, nom, segment, canal, message, statut, nb_envoyes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    awa.mid, "Offre Tabaski", "tous", "whatsapp",
    "Tabaski approche ! Chez Salon Awa Coiffure, -10 % sur les tresses jusqu'au 20. À très vite {prenom} !",
    "envoye", 26, iso(5));
  ins("INSERT INTO messages (customer_id, merchant_id, canal, modele, contenu, telephone, statut, cout, envoye_le) VALUES (NULL, ?, 'whatsapp', 'campagne', ?, ?, 'simule', 0, ?)",
    awa.mid, "Tabaski approche ! Chez Salon Awa Coiffure, -10 % sur les tresses jusqu'au 20.", aw(101), iso(5, 10));
  ins("INSERT INTO payments (merchant_id, fournisseur, reference, montant_fcfa, statut, created_at) VALUES (?, 'wave', ?, 12000, 'paye', ?)",
    awa.mid, "WAVE-DEMO-0001", iso(3));
  ins("INSERT INTO payments (merchant_id, fournisseur, reference, montant_fcfa, statut, created_at) VALUES (?, 'orange', ?, 12000, 'paye', ?)",
    awa.mid, "OM-DEMO-0002", iso(33));

  /* 2. Chez Fatou Restaurant — Starter */
  const fatou = createMerchant({
    nom: "Chez Fatou Restaurant", metier: "Restaurant / Fast-food", tel: "+221771234569", ville: "Dakar", quartier: "Yoff",
    slug: "chez-fatou", plan: "starter", ownerNom: "Fatou Diop", ownerTel: "+221771234569", pin: "1234",
    createdDaysAgo: 95,
  });
  const fatouFinal = (db.prepare("SELECT id, seuil FROM rewards WHERE program_id = ? AND type = 'final'").get(fatou.programId)) as { id: number; seuil: number };
  const ft = (n: number) => `+22170${String(n).padStart(7, "0")}`;
  seedCustomers({
    mid: fatou.mid, programId: fatou.programId, type: "stamps", tampons: 8, trancheFcfa: 100, pointsParTranche: 1,
    finalRewardId: fatouFinal.id, finalSeuil: fatouFinal.seuil, storeId: fatou.storeId, staffIds: fatou.staffIds, baseDate: 95,
    customers: [
      { prenom: "Omar", tel: ft(201), visits: 14, lastDaysAgo: 1, prix: 3500 },
      { prenom: "Aminata", tel: ft(202), visits: 9, lastDaysAgo: 2, prix: 2500 },
      { prenom: "Ismaila", tel: ft(203), visits: 7, lastDaysAgo: 4, prix: 3000 },
      { prenom: "Dieynaba", tel: ft(204), visits: 5, lastDaysAgo: 9, prix: 2500 },
      { prenom: "Lamine", tel: ft(205), visits: 3, lastDaysAgo: 40, prix: 3000 },
      { prenom: "Nogaye", tel: ft(206), visits: 2, lastDaysAgo: 30, prix: 2000 },
      { prenom: "Samba", tel: ft(207), visits: 1, lastDaysAgo: 2, createdDaysAgo: 3, prix: 3500 },
      { prenom: "Awa", tel: ft(208), visits: 11, lastDaysAgo: 3, prix: 3000 },
    ],
  });
  ins("INSERT INTO payments (merchant_id, fournisseur, reference, montant_fcfa, statut, created_at) VALUES (?, 'orange', ?, 5000, 'paye', ?)",
    fatou.mid, "OM-DEMO-0101", iso(2));

  /* 3. Pâtisserie Douceur — Gratuit, carte à points */
  const douceur = createMerchant({
    nom: "Pâtisserie Douceur", metier: "Pâtisserie / Boulangerie", tel: "+221781234567", ville: "Dakar", quartier: "Almadies",
    slug: "patisserie-douceur", plan: "gratuit", ownerNom: "Aïda Bâ", ownerTel: "+221781234567", pin: "1234",
    createdDaysAgo: 60,
  });
  const douceurFinal = (db.prepare("SELECT id, seuil FROM rewards WHERE program_id = ? AND type = 'final'").get(douceur.programId)) as { id: number; seuil: number };
  const pd = (n: number) => `+22178${String(n).padStart(7, "0")}`;
  seedCustomers({
    mid: douceur.mid, programId: douceur.programId, type: "points", tampons: 300, trancheFcfa: 100, pointsParTranche: 1,
    finalRewardId: douceurFinal.id, finalSeuil: douceurFinal.seuil, storeId: douceur.storeId, staffIds: douceur.staffIds, baseDate: 60,
    customers: [
      { prenom: "Cécile", tel: pd(301), visits: 7, lastDaysAgo: 1, prix: 3000 },
      { prenom: "Mariama", tel: pd(302), visits: 5, lastDaysAgo: 3, prix: 2500 },
      { prenom: "Binta", tel: pd(303), visits: 4, lastDaysAgo: 6, prix: 5000 },
      { prenom: "Jean", tel: pd(304), visits: 2, lastDaysAgo: 45, prix: 2000 },
      { prenom: "Sophie", tel: pd(305), visits: 1, lastDaysAgo: 2, createdDaysAgo: 4, prix: 4500 },
      { prenom: "Mame Diarra", tel: pd(306), visits: 3, lastDaysAgo: 12, prix: 3500 },
    ],
  });

  /* 4. Barber King — Starter, Thiès */
  const king = createMerchant({
    nom: "Barber King", metier: "Coiffure / Barbier", tel: "+221761234567", ville: "Thiès", quartier: "Escale",
    slug: "barber-king", plan: "starter", ownerNom: "Pape Guèye", ownerTel: "+221761234567", pin: "1234",
    createdDaysAgo: 75,
  });
  const kingFinal = (db.prepare("SELECT id, seuil FROM rewards WHERE program_id = ? AND type = 'final'").get(king.programId)) as { id: number; seuil: number };
  const bk = (n: number) => `+22176${String(n).padStart(7, "0")}`;
  seedCustomers({
    mid: king.mid, programId: king.programId, type: "stamps", tampons: 10, trancheFcfa: 100, pointsParTranche: 1,
    finalRewardId: kingFinal.id, finalSeuil: kingFinal.seuil, storeId: king.storeId, staffIds: king.staffIds, baseDate: 75,
    customers: [
      { prenom: "Ibrahima", tel: bk(401), visits: 12, lastDaysAgo: 1, prix: 2000 },
      { prenom: "Cheikh", tel: bk(402), visits: 6, lastDaysAgo: 2, prix: 1500 },
      { prenom: "Aliou", tel: bk(403), visits: 4, lastDaysAgo: 35, prix: 2000 },
      { prenom: "Lamine", tel: bk(404), visits: 2, lastDaysAgo: 5, prix: 1500 },
      { prenom: "Baye", tel: bk(405), visits: 1, lastDaysAgo: 2, createdDaysAgo: 3, prix: 2000 },
    ],
  });

  // Pré-inscriptions reçues depuis le site vitrine
  ins("INSERT INTO preinscriptions (commerce, metier, telephone, ville, statut, created_at) VALUES (?, ?, ?, ?, 'nouveau', ?)",
    "Boutique Teranga", "Boutique / Maroquinerie", "+221771112233", "Dakar, Plateau", iso(1));
  ins("INSERT INTO preinscriptions (commerce, metier, telephone, ville, statut, created_at) VALUES (?, ?, ?, ?, 'contacte', ?)",
    "Institut Nafi", "Institut de beauté", "+221781112244", "Dakar, Ouakam", iso(4));
}
