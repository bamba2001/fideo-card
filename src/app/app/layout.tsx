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
  const plan = planOf(s.merchant.plan);
  const planKey = planKeyOf(s.merchant.plan);
  const suspended = s.merchant.statut !== "actif";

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
      {suspended && (
        <div className="bg-red-600 px-4 py-2.5 text-center text-sm font-semibold text-white">
          Ce commerce est suspendu. Contactez Fidéo Card pour le réactiver.
        </div>
      )}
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
