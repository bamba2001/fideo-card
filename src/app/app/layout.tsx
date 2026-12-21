export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { getMerchantSession } from "@/lib/auth";
import { planOf, planKeyOf } from "@/lib/plans";
import { Logo } from "@/components/Logo";
import { AppNav } from "@/components/app/AppNav";
import { LogoutButton } from "@/components/app/LogoutButton";

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "F"
  );
}

const PLAN_BADGE: Record<string, string> = {
  gratuit: "bg-anthracite/5 text-anthracite/60 ring-anthracite/10",
  starter: "bg-vert/10 text-vert ring-vert/20",
  pro: "bg-or/25 text-anthracite ring-or/50",
};

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const s = await getMerchantSession();
  if (!s) redirect("/connexion");
  if (s.merchant.statut !== "actif") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-creme px-4 text-center">
        <Logo />
        <span className="mt-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-2xl ring-1 ring-red-200" aria-hidden="true">
          ⛔
        </span>
        <h1 className="mt-4 text-2xl font-bold text-anthracite">Commerce suspendu</h1>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-anthracite/65">
          Le commerce « {s.merchant.nom} » est suspendu. Toutes les actions sont bloquées. Contactez Fidéo Card pour le réactiver.
        </p>
        <div className="mt-6">
          <LogoutButton />
        </div>
      </div>
    );
  }
  const plan = planOf(s.merchant.plan);
  const planKey = planKeyOf(s.merchant.plan);

  return (
    <div className="min-h-screen bg-creme">
      <header className="no-print sticky top-0 z-30 border-b border-anthracite/8 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/app" aria-label="Fidéo Card, espace commerçant" className="shrink-0">
            <Logo />
          </Link>
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <span
              className={`hidden rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ring-1 sm:inline ${PLAN_BADGE[planKey] ?? PLAN_BADGE.gratuit}`}
            >
              {plan.nom}
            </span>
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-vert text-[11px] font-bold text-creme"
                aria-hidden="true"
              >
                {initials(s.user.nom)}
              </span>
              <span className="hidden min-w-0 flex-col leading-tight md:flex">
                <span className="truncate text-sm font-semibold text-anthracite">{s.user.nom}</span>
                <span className="truncate text-[11px] text-anthracite/50">{s.merchant.nom}</span>
              </span>
            </div>
            <LogoutButton />
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-3 pb-2">
          <AppNav />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">{children}</main>
      <footer className="no-print mx-auto flex max-w-6xl flex-col gap-2 px-4 pb-8 pt-2 text-xs text-anthracite/50 sm:flex-row sm:items-center sm:justify-between">
        <p>
          Fidéo Card · Plan {plan.nom} ({planKey})
        </p>
        <div className="flex items-center gap-4">
          <Link href="/app/kit" className="transition hover:text-vert">Kit & QR</Link>
          <Link href="/app/abonnement" className="transition hover:text-vert">Abonnement</Link>
          <Link href="/" className="transition hover:text-vert">Site vitrine</Link>
        </div>
      </footer>
    </div>
  );
}
