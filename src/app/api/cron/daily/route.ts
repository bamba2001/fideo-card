import { NextResponse } from "next/server";
import { connection } from "next/server";
import { cronDenied } from "@/lib/cron-auth";
import { audit } from "@/lib/auth";
import { runDailyAutomations } from "@/lib/automations";
import { isRealWhatsApp } from "@/lib/messaging";

/**
 * Tâche planifiée quotidienne (Vercel Cron) :
 * relances des clients inactifs, anniversaires, récompenses prêtes.
 * Protégée par CRON_SECRET (en-tête Authorization: Bearer <secret>).
 */
export async function GET(req: Request) {
  const denied = cronDenied(req);
  if (denied) return denied;
  await connection();

  const { merchants, skipped, counts } = await runDailyAutomations();
  const total = counts.relances + counts.anniversaires + counts.recompenses;
  const simulated = !isRealWhatsApp();

  await audit(null, "cron", "relances_planifiees", "cron", { merchants, skipped, ...counts });

  return NextResponse.json({
    ok: true,
    merchants,
    skipped,
    relances: counts.relances,
    anniversaires: counts.anniversaires,
    recompenses: counts.recompenses,
    total,
    simulated,
  });
}
