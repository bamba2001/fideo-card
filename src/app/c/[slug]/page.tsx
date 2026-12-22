export const instant = false;

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { get, all } from "@/lib/db";
import { getSession, type Merchant } from "@/lib/auth";
import { getProgramBundle } from "@/lib/queries";
import { Logo } from "@/components/Logo";
import { JoinForm } from "@/components/client/JoinForm";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const merchant = await get<Merchant>("SELECT * FROM merchants WHERE slug = ?", slug);
  if (!merchant || merchant.statut !== "actif") {
    return { title: "Carte de fidélité – Fidéo Card", robots: { index: false, follow: false } };
  }
  const title = `Carte de fidélité – ${merchant.nom}`;
  const lieu = [merchant.quartier, merchant.ville].filter(Boolean).join(", ");
  const description = `Carte de fidélité ${merchant.nom}${lieu ? ` (${lieu})` : ""} : tampons, points, récompenses et suivi WhatsApp avec Fidéo Card. Sans application.`;
  return {
    title,
    description,
    openGraph: { title, description, type: "website", locale: "fr_SN", siteName: "Fidéo Card" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function JoinPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ p?: string }>;
}) {
  await connection();
  const { slug } = await params;
  const sp = await searchParams;
  const merchant = await get<Merchant>("SELECT * FROM merchants WHERE slug = ?", slug);
  if (!merchant || merchant.statut !== "actif") notFound();
  const bundle = await getProgramBundle(merchant.id);
  if (!bundle.program || !bundle.program.actif) notFound();
  const offers = await all<{ id: number; titre: string; texte: string }>("SELECT id, titre, texte FROM offers WHERE merchant_id = ? AND actif = 1 ORDER BY id DESC", merchant.id);
  const session = await getSession();
  const isClient = session?.role === "client";
  const accent = bundle.design.accent ?? merchant.couleur_secondaire;
  const fond = bundle.design.fond ?? merchant.couleur_primaire;
  const finalReward = bundle.rewards.find((r) => r.type === "final");
  const unit = bundle.type === "stamps" ? "tampons" : "points";

  return (
    <div className="min-h-screen bg-creme">
      <div className="px-4 pb-16 pt-6 text-creme" style={{ background: `linear-gradient(160deg, ${fond}, #10241c)` }}>
        <div className="mx-auto max-w-md">
          <div className="flex items-center justify-between">
            <Link href="/"><Logo variant="light" /></Link>
            {isClient && <Link href="/mes-cartes" className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold">Mes cartes</Link>}
          </div>
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.22em]" style={{ color: accent }}>{merchant.nom}</p>
          <h1 className="mt-1 text-3xl font-bold leading-tight">Votre carte de fidélité</h1>
          <p className="mt-2 text-sm text-creme/80">
            {finalReward ? `${finalReward.libelle} après ${finalReward.seuil} ${unit}.` : "Cumulez des avantages à chaque visite."}
          </p>

          <div className="mt-6 rounded-3xl bg-black/20 p-4 backdrop-blur">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">{bundle.program.description || `Carte ${merchant.nom}`}</p>
              <span className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase text-anthracite" style={{ background: accent }}>Fidélité</span>
            </div>
            {bundle.type === "stamps" ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {Array.from({ length: Math.min(bundle.params.tampons, 30) }).map((_, i) => (
                  <span key={i} className="h-6 w-6 rounded-full border-2 border-white/30 text-center text-[10px] leading-5 text-white/50">+1</span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs text-creme/70">
                {bundle.params.pointsParTranche} point(s) par tranche de {bundle.params.trancheFcfa} FCFA dépensés.
              </p>
            )}
            {bundle.rewards.length > 0 && (
              <ul className="mt-3 flex flex-col gap-1 text-xs text-creme/85">
                {bundle.rewards.map((r) => (
                  <li key={r.id}>{r.type === "final" ? "🎁" : "⭐"} {r.libelle} — {r.seuil} {unit}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto -mt-8 max-w-md px-4">
        <div className="rounded-3xl bg-white p-6 shadow-2xl shadow-vert-fonce/15 ring-1 ring-black/5">
          <h2 className="text-lg font-bold text-anthracite">Recevez votre carte</h2>
          <p className="mb-4 mt-1 text-sm text-anthracite/70">Entrez votre prénom et votre numéro. C&apos;est tout.</p>
          <JoinForm slug={merchant.slug} merchantNom={merchant.nom} parrain={sp.p?.toUpperCase()} />
        </div>

        {offers.length > 0 && (
          <div className="mt-5 flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-anthracite/65">Offres en cours</p>
            {offers.map((o) => (
              <div key={o.id} className="rounded-2xl bg-white p-4 ring-1 ring-black/5">
                <p className="text-sm font-bold text-anthracite">🎉 {o.titre}</p>
                {o.texte && <p className="mt-0.5 text-xs text-anthracite/70">{o.texte}</p>}
              </div>
            ))}
          </div>
        )}

        <p className="mt-8 text-center text-xs text-anthracite/65">
          Propulsé par <Link href="/" className="font-semibold text-vert underline underline-offset-2">Fidéo Card</Link> · Vos clients reviennent.
        </p>
      </div>
    </div>
  );
}
