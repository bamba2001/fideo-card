export const instant = false;

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getSession } from "@/lib/auth";
import { adminOverview } from "@/lib/queries";
import { AdminPanel } from "@/components/admin/AdminPanel";

export const metadata = {
  title: "Administration – Fidéo Card",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminPage() {
  await connection();
  const s = await getSession();
  if (!s || s.role !== "admin") redirect("/admin/connexion");
  const overview = await adminOverview();
  return (
    <div className="min-h-screen bg-creme">
      <AdminPanel
        totals={overview.totals}
        merchants={overview.merchants.map((m) => ({
          id: m.id, nom: m.nom, metier: m.metier, telephone: m.telephone, ville: m.ville, quartier: m.quartier,
          slug: m.slug, plan: m.plan, statut: m.statut, created_at: m.created_at, clients: m.clients, passages: m.passages,
        }))}
        preinscriptions={overview.preinscriptions}
        messages={overview.messages}
        pendingPayments={overview.pendingPayments}
      />
    </div>
  );
}
