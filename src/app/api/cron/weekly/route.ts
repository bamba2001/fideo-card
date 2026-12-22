import { NextResponse } from "next/server";
import { connection } from "next/server";
import { cronDenied } from "@/lib/cron-auth";
import { audit } from "@/lib/auth";
import { runWeeklyRecaps } from "@/lib/automations";
import { isRealWhatsApp } from "@/lib/messaging";

/**
 * Tâche planifiée hebdomadaire (Vercel Cron, lundi matin) :
 * récap des 7 derniers jours envoyé sur WhatsApp au propriétaire de chaque commerce actif.
 * Protégée par CRON_SECRET (en-tête Authorization: Bearer <secret>).
 */
export async function GET(req: Request) {
  const denied = cronDenied(req);
  if (denied) return denied;
  await connection();

  const { merchants, sent } = await runWeeklyRecaps();
  const simulated = !isRealWhatsApp();

  await audit(null, "cron", "recap_hebdomadaire", "cron", { merchants, sent });

  return NextResponse.json({ ok: true, merchants, sent, simulated });
}
