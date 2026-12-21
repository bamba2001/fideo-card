import { fail } from "@/lib/api";
import { audit, getActiveMerchantSession } from "@/lib/auth";
import { planOf } from "@/lib/plans";
import { listMemberships } from "@/lib/queries";

function csvCell(v: string | number | null): string {
  const s = String(v ?? "");
  return `"${s.replaceAll('"', '""')}"`;
}

export async function GET() {
  const s = await getActiveMerchantSession();
  if (!s.ok) return fail(s.error, s.status);
  if (s.session.role === "merchant" && s.session.staffRole !== "owner") {
    return fail("Seul le propriétaire peut exporter les clients.", 403);
  }
  if (!planOf(s.merchant.plan).exportCsv) {
    return fail("L'export des clients est disponible à partir du plan Starter.", 403);
  }
  const rows = await listMemberships(s.merchant.id);
  const header = ["Prénom", "Téléphone", "Niveau", "Solde", "Passages", "Total dépensé (FCFA)", "Dernier passage", "Consentement", "Inscrit le"];
  const lines = [header.map(csvCell).join(";")];
  for (const r of rows) {
    lines.push([
      r.prenom, r.telephone, r.niveau, r.solde, r.visits, r.total_depense, r.last_visit ?? "", r.consentement ? "oui" : "non", r.created_at,
    ].map(csvCell).join(";"));
  }
  await audit(s.merchant.id, s.user.nom, "export_clients", "customers", { count: rows.length });
  return new Response("\uFEFF" + lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="clients-${s.merchant.slug}.csv"`,
    },
  });
}
