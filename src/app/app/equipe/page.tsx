export const instant = false;

import { redirect } from "next/navigation";
import { getMerchantSession } from "@/lib/auth";
import { all } from "@/lib/db";
import { planOf } from "@/lib/plans";
import { TeamPanel } from "@/components/app/TeamPanel";

export const metadata = { title: "Équipe – Fidéo Card" };

export default async function EquipePage() {
  const s = await getMerchantSession();
  if (!s) redirect("/connexion");
  if (s.merchant.statut !== "actif") return null;
  const { merchant, session, user } = s;
  const plan = planOf(merchant.plan);
  const isOwner = session.role === "merchant" && session.staffRole === "owner";

  const employeeRows = await all<{ id: number; nom: string; telephone: string; role: string; created_at: string; failed_attempts: number; locked: number }>(
    `SELECT id, nom, telephone, role, created_at, failed_attempts,
            CASE WHEN locked_until IS NOT NULL AND locked_until > strftime('%Y-%m-%dT%H:%M:%fZ', 'now') THEN 1 ELSE 0 END AS locked
     FROM merchant_users WHERE merchant_id = ? ORDER BY id`,
    merchant.id,
  );
  const employees = employeeRows.map((u) => ({
    id: u.id, nom: u.nom, telephone: u.telephone, role: u.role, created_at: u.created_at,
    locked: u.locked === 1,
    failed_attempts: u.failed_attempts ?? 0,
  }));
  const stores = await all<{ id: number; nom: string; adresse: string; quartier: string; ville: string }>(
    "SELECT id, nom, adresse, quartier, ville FROM stores WHERE merchant_id = ? ORDER BY id",
    merchant.id,
  );
  const logs = await all<{ id: number; acteur: string; action: string; entite: string; details: string; created_at: string }>(
    "SELECT id, acteur, action, entite, details, created_at FROM audit_logs WHERE merchant_id = ? ORDER BY id DESC LIMIT 25",
    merchant.id,
  );

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-anthracite sm:text-3xl">Équipe et boutiques</h1>
        <p className="mt-1 text-sm text-anthracite/60">Ajoutez vos employés, vos boutiques et suivez toutes les actions.</p>
      </div>
      <TeamPanel
        employees={employees}
        stores={stores}
        logs={logs}
        canEmployees={isOwner && plan.employes}
        canStores={isOwner && plan.multiBoutiques}
        planNom={plan.nom}
        currentUserId={user.id}
      />
    </div>
  );
}
