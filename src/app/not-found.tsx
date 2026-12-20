import Link from "next/link";
import { Logo } from "@/components/Logo";
import { IconArrowRight } from "@/components/icons";

export const metadata = { title: "Page introuvable – Fidéo Card" };

export default function NotFound() {
  return (
    <div className="bg-grid relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-creme px-4 py-16 text-center">
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-vert/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-or/20 blur-3xl" />
      <div className="relative animate-fade-up">
        <Link href="/" aria-label="Fidéo Card, accueil">
          <Logo />
        </Link>
        <p className="mt-10 text-7xl font-bold tracking-tight text-vert sm:text-8xl">404</p>
        <h1 className="mt-3 text-2xl font-bold text-anthracite sm:text-3xl">Cette page n’existe pas</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-anthracite/65">
          Le lien est peut-être incomplet, ou le commerce a changé d’adresse. Revenez à l’accueil ou
          cherchez un commerce près de chez vous.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-vert px-6 py-3 text-sm font-bold text-creme shadow-lg shadow-vert/25 transition hover:-translate-y-0.5 hover:bg-vert-clair"
          >
            Retour à l’accueil
            <IconArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/bons-plans"
            className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-anthracite/15 bg-white px-6 py-3 text-sm font-semibold text-anthracite transition hover:border-vert/40 hover:text-vert"
          >
            Voir les bons plans
          </Link>
        </div>
      </div>
    </div>
  );
}
