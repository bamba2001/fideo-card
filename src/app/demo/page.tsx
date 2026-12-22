import Link from "next/link";
import { Logo } from "@/components/Logo";
import { VideoSection } from "@/components/landing/VideoSection";

export const metadata = {
  title: "Démo – Fidéo Card en 90 secondes",
  description:
    "Découvrez Fidéo Card en vidéo et essayez la carte de fidélité de démonstration : QR, tampons, WhatsApp.",
};

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-creme">
      <header className="border-b border-anthracite/8 bg-white/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-5 py-4">
          <Link href="/" aria-label="Fidéo Card, accueil">
            <Logo />
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center text-sm font-semibold text-vert underline underline-offset-2"
          >
            ← Retour au site
          </Link>
        </div>
      </header>

      <main>
        <div className="mx-auto max-w-5xl px-5 pt-10 sm:pt-14">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-vert">Démonstration</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-anthracite sm:text-4xl">
            Fidéo Card en vidéo et en pratique
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-anthracite/70">
            La vidéo de présentation sous-titrée (français et wolof) sera ajoutée ici dès sa
            livraison. En attendant, ouvrez la carte de démonstration : vous verrez la carte
            client, les tampons et la récompense.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/c/salon-awa-coiffure"
              className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-vert px-6 py-3 text-sm font-bold text-creme shadow-lg shadow-vert/25 transition hover:bg-vert-clair"
            >
              Essayer la carte de démonstration
            </Link>
            <Link
              href="/inscription"
              className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-anthracite/15 bg-white px-6 py-3 text-sm font-semibold text-anthracite transition hover:border-vert/40 hover:text-vert"
            >
              Créer ma carte gratuitement
            </Link>
          </div>
        </div>

        <VideoSection />

        <div className="mx-auto max-w-5xl px-5 pb-16">
          <div className="rounded-3xl border border-anthracite/8 bg-white p-6 text-sm leading-relaxed text-anthracite/70">
            <p className="font-semibold text-anthracite">À venir dans cette page</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Vidéo longue (1 min 30) avec sous-titres français et wolof.</li>
              <li>Courtes vidéos par fonction : scan et tampon, relance WhatsApp, tableau de bord.</li>
              <li>Version verticale 9:16 pour WhatsApp Statut, Instagram et TikTok.</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
