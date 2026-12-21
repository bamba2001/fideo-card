export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { getMerchantSession } from "@/lib/auth";
import { getProgramBundle, listMemberships, segmentsOf } from "@/lib/queries";
import { planOf } from "@/lib/plans";
import { isAtRisk, isNew, rewardReady } from "@/lib/loyalty";
import { timeAgo } from "@/lib/ui";
import { SEGMENTS, type SegmentKey } from "@/lib/templates";

export const metadata = { title: "Clients – Fidéo Card" };

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; segment?: string }>;
}) {
  const s = await getMerchantSession();
  if (!s) redirect("/connexion");
  if (s.merchant.statut !== "actif") return null;
  const { merchant, session } = s;
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().toLowerCase();
  const segment = (sp.segment && sp.segment in SEGMENTS ? sp.segment : "tous") as SegmentKey;
  const bundle = await getProgramBundle(merchant.id);
  const plan = planOf(merchant.plan);
  const unit = bundle.type === "stamps" ? "tampons" : "points";

  const allMembers = await listMemberships(merchant.id);
  const members = allMembers.filter((m) => {
    const okSeg = segmentsOf(m, bundle.rewards, merchant.inactive_jours).includes(segment);
    const okQ = !q || m.prenom.toLowerCase().includes(q) || m.telephone.includes(q.replace(/\s/g, "")) || m.telephone.includes(q);
    return okSeg && okQ;
  });

  const counts: Record<string, number> = { tous: allMembers.length };
  for (const key of Object.keys(SEGMENTS)) {
    counts[key] = key === "tous" ? allMembers.length : allMembers.filter((m) => segmentsOf(m, bundle.rewards, merchant.inactive_jours).includes(key as SegmentKey)).length;
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-anthracite sm:text-3xl">Clients</h1>
          <p className="mt-1 text-sm text-anthracite/60">{members.length} client(s) affiché(s) sur {allMembers.length}.</p>
        </div>
        {plan.exportCsv && session.role === "merchant" && session.staffRole === "owner" ? (
          <a href="/api/export/clients" className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-vert/30 bg-white px-4 py-2 text-sm font-semibold text-vert transition hover:bg-vert hover:text-creme">
            ⬇️ Exporter en CSV
          </a>
        ) : (
          <Link href="/app/abonnement" className="text-xs font-semibold text-anthracite/50 underline underline-offset-2">
            Export CSV : plan Starter
          </Link>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(SEGMENTS) as SegmentKey[]).map((key) => {
          const active = key === segment;
          const href = `/app/clients?segment=${key}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
          return (
            <Link key={key} href={href} className={`rounded-full px-3.5 py-2 text-xs font-semibold transition ${active ? "bg-vert text-creme" : "bg-white text-anthracite/65 ring-1 ring-black/5 hover:text-vert"}`}>
              {SEGMENTS[key]} <span className={active ? "text-creme/70" : "text-anthracite/40"}>({counts[key]})</span>
            </Link>
          );
        })}
      </div>

      <form method="get" className="flex gap-2">
        <input type="hidden" name="segment" value={segment} />
        <input
          name="q"
          defaultValue={sp.q ?? ""}
          placeholder="Rechercher un prénom ou un numéro…"
          className="w-full max-w-md rounded-xl border border-anthracite/15 bg-white px-4 py-3 text-sm text-anthracite outline-none focus:border-vert focus:ring-4 focus:ring-vert/15"
        />
        <button type="submit" className="min-h-[46px] rounded-full bg-vert px-5 py-2.5 text-sm font-bold text-creme">Rechercher</button>
      </form>

      <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
        <div className="hidden grid-cols-12 gap-2 border-b border-anthracite/5 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-anthracite/45 sm:grid">
          <span className="col-span-4">Client</span>
          <span className="col-span-2">Niveau</span>
          <span className="col-span-2">Solde</span>
          <span className="col-span-1">Passages</span>
          <span className="col-span-3">Dernier passage</span>
        </div>
        {members.length === 0 && <p className="px-5 py-8 text-center text-sm text-anthracite/50">Aucun client pour ce filtre.</p>}
        <div className="divide-y divide-anthracite/5">
          {members.map((m) => {
            const ready = rewardReady(m.solde, bundle.rewards);
            const risky = isAtRisk(m.last_visit, merchant.inactive_jours);
            const fresh = isNew(m.created_at, 14);
            return (
              <Link key={m.id} href={`/app/clients/${m.id}`} className="grid grid-cols-2 gap-2 px-5 py-3.5 text-sm transition hover:bg-creme sm:grid-cols-12 sm:items-center">
                <div className="col-span-2 sm:col-span-4">
                  <p className="font-semibold text-anthracite">{m.prenom}</p>
                  <p className="text-xs text-anthracite/50">{m.telephone.replace("+221", "+221 ").replace(/(\d{2}) (\d{3})(\d{2})(\d{2})/, "$1 $2 $3 $4")}</p>
                  <div className="mt-1 flex flex-wrap gap-1 sm:hidden">
                    {ready && <span className="rounded-full bg-or/25 px-2 py-0.5 text-[10px] font-bold text-anthracite">🎁 Prête</span>}
                    {risky && <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-600">À relancer</span>}
                    {fresh && <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">Nouveau</span>}
                  </div>
                </div>
                <span className="col-span-1 sm:col-span-2">
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${m.niveau === "Or" ? "bg-or/25 text-anthracite" : m.niveau === "Argent" ? "bg-anthracite/10 text-anthracite" : "bg-orange-50 text-orange-800"}`}>{m.niveau}</span>
                </span>
                <span className="col-span-1 font-semibold text-anthracite sm:col-span-2">{m.solde} {unit}</span>
                <span className="col-span-1 text-anthracite/65 sm:col-span-1">{m.visits}</span>
                <span className="col-span-2 text-xs text-anthracite/55 sm:col-span-3">
                  {timeAgo(m.last_visit)}
                  <span className="hidden flex-wrap gap-1 sm:mt-1 sm:flex">
                    {ready && <span className="rounded-full bg-or/25 px-2 py-0.5 text-[10px] font-bold text-anthracite">🎁 Prête</span>}
                    {risky && <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-600">À relancer</span>}
                    {fresh && <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">Nouveau</span>}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
