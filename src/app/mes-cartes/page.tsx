export const instant = false;

import Link from "next/link";
import { headers } from "next/headers";
import { connection } from "next/server";
import { all, get } from "@/lib/db";
import { getSession, type Customer } from "@/lib/auth";
import { finalThreshold, remaining, resolveParams, rewardReady } from "@/lib/loyalty";
import { planOf } from "@/lib/plans";
import { Logo } from "@/components/Logo";
import { ClientCards, type ClientCardData } from "@/components/client/ClientCards";
import { waLink, withinLastDays } from "@/lib/ui";

export const metadata = { title: "Mes cartes – Fidéo Card" };

type Row = {
  id: number; solde: number; niveau: string; consentement: number; code_parrainage: string;
  type: "stamps" | "points" | "tiers"; params_json: string; design_json: string; description: string;
  merchant_id: number; merchant_nom: string; slug: string; plan: string; merchant_tel: string;
  couleur_primaire: string; couleur_secondaire: string; program_id: number;
};

export default async function MesCartesPage() {
  await connection();
  const session = await getSession();
  if (!session || session.role !== "client") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-creme px-4 text-center">
        <Logo />
        <h1 className="mt-6 text-2xl font-bold text-anthracite">Vos cartes de fidélité</h1>
        <p className="mt-2 max-w-sm text-sm text-anthracite/60">
          Scannez le QR code chez votre commerçant, ou choisissez un commerce ci-dessous pour recevoir votre carte.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href="/bons-plans" className="rounded-full bg-vert px-5 py-3 text-sm font-bold text-creme">Voir les commerces</Link>
          <Link href="/" className="rounded-full border border-anthracite/15 px-5 py-3 text-sm font-semibold text-anthracite/70">Retour au site</Link>
        </div>
      </div>
    );
  }

  const customer = await get<Customer>("SELECT * FROM customers WHERE id = ?", session.uid);
  if (!customer) {
    return <div className="p-8 text-center text-anthracite/60">Compte introuvable.</div>;
  }

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  const origin = `${proto}://${host}`;

  const rows = await all<Row>(
    `SELECT m.id, m.solde, m.niveau, m.consentement, m.code_parrainage, p.id AS program_id, p.type, p.params_json, p.design_json, p.description,
            mc.id AS merchant_id, mc.nom AS merchant_nom, mc.slug, mc.plan, mc.telephone AS merchant_tel,
            mc.couleur_primaire, mc.couleur_secondaire
     FROM memberships m JOIN programs p ON p.id = m.program_id JOIN merchants mc ON mc.id = m.merchant_id
     WHERE m.customer_id = ? AND mc.statut = 'actif'
     ORDER BY m.created_at DESC`,
    customer.id,
  );

  const cards: ClientCardData[] = [];
  for (const r of rows) {
    const rewards = await all<{ id: number; seuil: number; libelle: string; type: string }>(
      "SELECT id, seuil, libelle, type FROM rewards WHERE program_id = ? ORDER BY seuil ASC", r.program_id,
    );
    const params = resolveParams(JSON.parse(r.params_json || "{}"));
    const design = JSON.parse(r.design_json || "{}") as { fond?: string; accent?: string };
    const finalReward = rewards.find((x) => x.type === "final");
    const seuil = finalThreshold(rewards.map((x) => ({ ...x, type: x.type as "final" | "intermediaire", expiration_jours: null })));
    const ready = rewardReady(r.solde, rewards.map((x) => ({ ...x, type: x.type as "final" | "intermediaire", expiration_jours: null })));
    const rest = remaining(r.solde, rewards.map((x) => ({ ...x, type: x.type as "final" | "intermediaire", expiration_jours: null })), r.type, JSON.parse(r.params_json || "{}"));
    const unit = r.type === "stamps" ? "tampon(s)" : "point(s)";
    const restLabel = ready ? "Récompense prête !" : finalReward ? `Encore ${rest} ${unit} avant : ${finalReward.libelle}` : "Chaque visite compte";
    const offers = await all<{ titre: string; texte: string }>("SELECT titre, texte FROM offers WHERE merchant_id = ? AND actif = 1 ORDER BY id DESC LIMIT 3", r.merchant_id);
    const visits = await get<{ c: number; last: string | null }>(
      "SELECT COUNT(*) AS c, MAX(created_at) AS last FROM visits WHERE membership_id = ? AND statut = 'valid'", r.id,
    );
    const prizes = await all<{ libelle: string }>("SELECT libelle FROM wheel_prizes WHERE merchant_id = ? AND (stock IS NULL OR stock > 0)", r.merchant_id);
    const lastSpin = await get<{ created_at: string }>("SELECT created_at FROM wheel_spins WHERE membership_id = ? ORDER BY id DESC LIMIT 1", r.id);
    const canSpin = prizes.length > 0 && (!lastSpin || !withinLastDays(lastSpin.created_at, 7));
    let nextSpin: string | null = null;
    if (lastSpin && !canSpin) {
      const d = new Date(new Date(lastSpin.created_at).getTime() + 7 * 86400000);
      nextSpin = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
    }
    cards.push({
      membershipId: r.id,
      merchantNom: r.merchant_nom,
      slug: r.slug,
      fond: design.fond ?? r.couleur_primaire,
      accent: design.accent ?? r.couleur_secondaire,
      type: r.type,
      description: r.description,
      solde: r.solde,
      niveau: r.niveau,
      tampons: params.tampons,
      rewards,
      finalLibelle: finalReward?.libelle ?? null,
      finalSeuil: seuil,
      ready,
      restLabel,
      progress: seuil > 0 ? Math.min(100, Math.round((r.solde / seuil) * 100)) : 0,
      visits: visits?.c ?? 0,
      lastVisit: visits?.last ?? null,
      offers,
      whatsappLink: waLink(r.merchant_tel, `Bonjour ${r.merchant_nom} !`),
      referralUrl: `${origin}/c/${r.slug}?p=${r.code_parrainage}`,
      parrainages: (await get<{ c: number }>("SELECT COUNT(*) AS c FROM referrals WHERE parrain_membership_id = ?", r.id))?.c ?? 0,
      wheel: {
        available: planOf(r.plan).roue && prizes.length > 0,
        canSpin,
        nextSpin,
        prizes: prizes.slice(0, 4).map((p) => p.libelle),
      },
      consentement: r.consentement === 1,
    });
  }

  return (
    <div className="min-h-screen bg-creme">
      <ClientCards prenom={customer.prenom} cards={cards} />
    </div>
  );
}
