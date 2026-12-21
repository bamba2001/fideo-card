export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { getMerchantSession } from "@/lib/auth";
import { merchantStats, membersOfSegment } from "@/lib/queries";
import { fcfa, num, timeAgo, waLink } from "@/lib/ui";
import { finalThreshold, rewardReady } from "@/lib/loyalty";
import { msgInactif, msgRecap } from "@/lib/messaging";
import { planOf } from "@/lib/plans";
import { CopyButton } from "@/components/app/CopyButton";

export const metadata = { title: "Tableau de bord – Fidéo Card" };

export default async function DashboardPage() {
  const s = await getMerchantSession();
  if (!s) redirect("/connexion");
  if (s.merchant.statut !== "actif") return null;
  const { merchant, user } = s;
  const stats = await merchantStats(merchant.id);
  const plan = planOf(merchant.plan);
  const unit = stats.type === "stamps" ? "tampons" : "points";
  const maxDay = Math.max(1, ...stats.graph.map((d) => d.count));
  const risky = (await membersOfSegment(merchant.id, "risque")).slice(0, 5);
  const recap = msgRecap(merchant.nom, stats.passages7, stats.nouveaux, stats.aRisque);
  const offre = "-10 % sur votre prochaine visite";

  const cards = [
    { label: "Passages aujourd'hui", value: num(stats.passagesJour), sub: `Hier : ${stats.passagesHier}`, icon: "🧾", tone: "bg-vert/10 text-vert" },
    { label: "Clients actifs (30 j)", value: num(stats.clientsActifs), sub: `sur ${num(stats.clientsTotal)} clients`, icon: "👥", tone: "bg-or/25 text-anthracite" },
    { label: "Nouveaux clients (14 j)", value: num(stats.nouveaux), sub: `${stats.passages7} passages cette semaine`, icon: "✨", tone: "bg-sky-100 text-sky-700" },
    { label: "Taux de retour", value: `${stats.tauxRetour} %`, sub: "clients revenus au moins 2 fois", icon: "🔁", tone: "bg-vert/10 text-vert" },
    { label: "Récompenses remises", value: num(stats.recompenses), sub: `${stats.prets} prête(s) à remettre`, icon: "🎁", tone: "bg-rose-100 text-rose-700" },
    { label: "Clients à relancer", value: num(stats.aRisque), sub: `inactifs depuis plus de ${merchant.inactive_jours} jours`, icon: "📣", tone: "bg-violet-100 text-violet-700" },
    { label: "Chiffre d'affaires (7 j)", value: fcfa(stats.ca7), sub: `${fcfa(stats.ca30)} sur 30 jours`, icon: "💰", tone: "bg-or/25 text-anthracite" },
    { label: "Messages envoyés", value: num(stats.messages), sub: "WhatsApp (réels ou simulés)", icon: "💬", tone: "bg-vert/10 text-vert" },
  ];

  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-vert">Tableau de bord</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-anthracite sm:text-3xl">Bonjour {user.nom} 👋</h1>
          <p className="mt-1 text-sm text-anthracite/60">Voici l&apos;activité de {merchant.nom}.</p>
        </div>
        <Link href="/app/scanner" className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-vert px-5 py-3 text-sm font-bold text-creme shadow-lg shadow-vert/25 transition hover:-translate-y-0.5 hover:bg-vert-fonce">
          📷 Ouvrir le scanner
        </Link>
      </div>

      {stats.prets > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-or/20 px-5 py-4 ring-1 ring-or/40">
          <p className="text-sm font-medium text-anthracite">
            🎁 <strong>{stats.prets} client(s)</strong> ont une récompense prête à retirer.
          </p>
          <Link href="/app/clients?segment=proches" className="text-sm font-bold text-vert underline underline-offset-4">Voir lesquels →</Link>
        </div>
      )}

      {!plan.campagnes && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-vert/5 px-5 py-4 ring-1 ring-vert/15">
          <p className="text-sm text-anthracite/75">
            Plan Gratuit : 1 carte, {plan.limiteClients} clients. Passez au Starter pour les messages WhatsApp, la roue et l&apos;export des clients.
          </p>
          <Link href="/app/abonnement" className="text-sm font-bold text-vert underline underline-offset-4">Voir les plans →</Link>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="group rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-vert/8">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-anthracite/50">{c.label}</p>
              <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-base ${c.tone}`}>{c.icon}</span>
            </div>
            <p className="mt-3 text-2xl font-bold leading-none tracking-tight text-anthracite tabular-nums">{c.value}</p>
            <p className="mt-2 text-xs text-anthracite/55">{c.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:col-span-3">
          <h2 className="font-bold text-anthracite">Passages des 7 derniers jours</h2>
          <div className="mt-5 flex h-36 items-end gap-2">
            {stats.graph.map((d) => (
              <div key={d.key} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="text-xs font-semibold text-anthracite/70">{d.count}</span>
                <div
                  className="animate-bar w-full rounded-t-lg bg-gradient-to-t from-vert to-vert-clair transition-all"
                  style={{ height: `${Math.max(5, (d.count / maxDay) * 100)}%` }}
                />
                <span className="text-[11px] font-medium uppercase text-anthracite/50">{d.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl bg-nuit p-5 text-creme shadow-sm lg:col-span-2">
          <h2 className="font-bold">Récapitulatif de la semaine</h2>
          <p className="rounded-xl bg-white/10 p-3 text-sm leading-relaxed text-creme/90">{recap}</p>
          <div className="flex flex-wrap items-center gap-2">
            <CopyButton text={recap} label="Copier le récap" className="border-white/20 text-creme/90 hover:border-or hover:text-or" />
            <a href={waLink(merchant.telephone, recap)} target="_blank" rel="noopener noreferrer" className="rounded-full bg-or px-3 py-1.5 text-xs font-bold text-anthracite">
              Recevoir sur WhatsApp
            </a>
          </div>
          <p className="text-xs text-creme/55">
            Envoi automatique chaque lundi avec WhatsApp Business configuré.
          </p>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-anthracite">Derniers passages</h2>
            <Link href="/app/clients" className="text-xs font-semibold text-vert underline underline-offset-2">Tous les clients</Link>
          </div>
          <div className="mt-3 divide-y divide-anthracite/5">
            {stats.recentVisits.length === 0 && <p className="py-4 text-sm text-anthracite/50">Aucun passage pour le moment.</p>}
            {stats.recentVisits.map((v) => (
              <div key={v.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-anthracite">{v.prenom}</p>
                  <p className="text-xs text-anthracite/50">{timeAgo(v.created_at)} · {v.staff_nom ?? "—"}</p>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${v.statut === "cancelled" ? "text-anthracite/40 line-through" : "text-vert"}`}>
                    +{v.valeur} {unit}
                  </p>
                  <p className="text-xs text-anthracite/45">{v.statut === "cancelled" ? "annulé" : fcfa(v.montant)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:col-span-2">
          <h2 className="font-bold text-anthracite">Clients à relancer</h2>
          {risky.length === 0 ? (
            <p className="mt-3 text-sm text-anthracite/50">Aucun client inactif. Bravo !</p>
          ) : (
            <div className="mt-3 divide-y divide-anthracite/5">
              {risky.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-2 py-2.5">
                  <div className="min-w-0">
                    <Link href={`/app/clients/${c.id}`} className="truncate font-semibold text-anthracite hover:text-vert">{c.prenom}</Link>
                    <p className="text-xs text-anthracite/50">{timeAgo(c.last_visit)}</p>
                  </div>
                  <a
                    href={waLink(c.telephone, msgInactif(c.prenom, merchant.nom, offre))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-full bg-vert/10 px-3 py-1.5 text-xs font-bold text-vert hover:bg-vert hover:text-creme"
                  >
                    WhatsApp
                  </a>
                </div>
              ))}
            </div>
          )}
          <Link href="/app/messages" className="mt-3 inline-block text-xs font-semibold text-vert underline underline-offset-2">
            Envoyer une relance à tous →
          </Link>
        </section>
      </div>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <h2 className="font-bold text-anthracite">Meilleurs clients</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
          {stats.topClients.map((c, i) => (
            <Link key={c.id} href={`/app/clients/${c.id}`} className="rounded-xl bg-creme p-3 transition hover:ring-2 hover:ring-vert/30">
              <p className="text-xs font-semibold text-anthracite/45">#{i + 1}</p>
              <p className="font-semibold text-anthracite">{c.prenom}</p>
              <p className="text-xs text-anthracite/55">{c.visits} passages · {c.niveau}</p>
              {rewardReady(c.solde, stats.rewards) && finalThreshold(stats.rewards) > 0 && (
                <p className="mt-1 text-xs font-bold text-vert">🎁 Récompense prête</p>
              )}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
