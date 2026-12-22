import Link from "next/link";
import { Logo } from "@/components/Logo";

export function LegalPage({
  title,
  updated = "22 décembre 2026",
  children,
}: {
  title: string;
  updated?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-creme">
      <header className="border-b border-anthracite/8 bg-white/80">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-4">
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

      <main className="mx-auto max-w-3xl px-5 py-10 sm:py-14">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-vert">Informations légales</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-anthracite sm:text-4xl">{title}</h1>
        <p className="mt-2 text-xs text-anthracite/70">Dernière mise à jour : {updated}</p>

        <div className="legal-prose mt-8 flex flex-col gap-7 text-[15px] leading-relaxed text-anthracite/85">
          {children}
        </div>

        <nav
          aria-label="Autres pages légales"
          className="mt-12 flex flex-wrap gap-x-5 gap-y-2 border-t border-anthracite/10 pt-6 text-sm font-semibold text-vert"
        >
          <Link href="/confidentialite" className="underline underline-offset-2">Confidentialité</Link>
          <Link href="/conditions" className="underline underline-offset-2">Conditions</Link>
          <Link href="/mentions-legales" className="underline underline-offset-2">Mentions légales</Link>
          <Link href="/contact" className="underline underline-offset-2">Contact</Link>
        </nav>
      </main>
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-bold text-anthracite">{title}</h2>
      {children}
    </section>
  );
}
