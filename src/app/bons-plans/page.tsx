export const instant = false;

import Link from "next/link";
import { connection } from "next/server";
import { all } from "@/lib/db";
import { Logo } from "@/components/Logo";

export const metadata = {
  title: "Bons plans – Commerces fidélité au Sénégal | Fidéo Card",
  description: "Découvrez les commerces de proximité qui offrent une carte de fidélité Fidéo Card et leurs récompenses.",
};

type Row = {
  slug: string; nom: string; metier: string; ville: string; quartier: string; couleur_primaire: string; plan: string;
  type: string; libelle: string | null; seuil: number | null; clients: number;
};

export default async function BonsPlansPage() {
  await connection();
  const rows = await all<Row>(
    `SELECT mc.slug, mc.nom, mc.metier, mc.ville, mc.quartier, mc.couleur_primaire, mc.plan,
            p.type,
            (SELECT r.libelle FROM rewards r WHERE r.program_id = p.id AND r.type = 'final' ORDER BY r.seuil LIMIT 1) AS libelle,
            (SELECT r.seuil FROM rewards r WHERE r.program_id = p.id AND r.type = 'final' ORDER BY r.seuil LIMIT 1) AS seuil,
            (SELECT COUNT(*) FROM memberships m WHERE m.merchant_id = mc.id) AS clients
     FROM merchants mc JOIN programs p ON p.merchant_id = mc.id
     WHERE mc.statut = 'actif' AND p.actif = 1
     ORDER BY mc.ville, mc.nom`,
  );

  return (
    <div className="min-h-screen bg-creme">
      <header className="border-b border-anthracite/5 bg-white/80">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <Link href="/"><Logo /></Link>
          <div className="flex items-center gap-3 text-sm font-semibold">
            <Link href="/mes-cartes" className="text-vert underline underline-offset-2">Mes cartes</Link>
            <Link href="/connexion" className="rounded-full bg-vert px-4 py-2 text-creme">Commerçant</Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10">
        <h1 className="text-3xl font-bold text-anthracite">Bons plans près de chez vous</h1>
        <p className="mt-2 text-anthracite/65">
          Ces commerces vous offrent une carte de fidélité. Scannez leur QR code ou choisissez un commerce pour recevoir votre carte en 10 secondes.
        </p>

        {rows.length === 0 ? (
          <p className="mt-8 rounded-2xl bg-white p-6 text-center text-anthracite/60 ring-1 ring-black/5">Aucun commerce pour le moment. Revenez bientôt !</p>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {rows.map((r) => (
              <Link key={r.slug} href={`/c/${r.slug}`} className="group flex flex-col rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-lg">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-anthracite group-hover:text-vert">{r.nom}</h2>
                    <p className="text-sm text-anthracite/55">{r.metier} · {[r.quartier, r.ville].filter(Boolean).join(", ")}</p>
                  </div>
                  <span className="h-9 w-9 shrink-0 rounded-xl" style={{ background: r.couleur_primaire }} aria-hidden="true" />
                </div>
                {r.libelle && (
                  <p className="mt-3 inline-flex w-fit rounded-full bg-or/20 px-3 py-1 text-xs font-bold text-anthracite">
                    🎁 {r.libelle} {r.seuil ? `(${r.seuil} ${r.type === "stamps" ? "tampons" : "points"})` : ""}
                  </p>
                )}
                <div className="mt-3 flex items-center justify-between text-xs text-anthracite/50">
                  <span>{r.clients} membre(s)</span>
                  <span className="font-bold text-vert">Recevoir ma carte →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
