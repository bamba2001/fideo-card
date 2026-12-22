import { fail, ok } from "@/lib/api";
import { audit, getActiveMerchantSession } from "@/lib/auth";
import { runMerchantAutomations } from "@/lib/automations";
import { isRealWhatsApp } from "@/lib/messaging";
import { planOf } from "@/lib/plans";

export async function POST() {
  const s = await getActiveMerchantSession();
  if (!s.ok) return fail(s.error, s.status);
  if (s.session.role === "merchant" && s.session.staffRole !== "owner") return fail("Seul le propriétaire peut lancer les relances.", 403);
  const { merchant } = s;
  const plan = planOf(merchant.plan);
  if (!plan.relances) return fail("Les relances automatiques sont disponibles avec le plan Pro.", 403);

  const { relances, anniversaires, recompenses } = await runMerchantAutomations(merchant);

  await audit(merchant.id, s.user.nom, "relances_automatiques", "automations", { relances, anniversaires, recompenses });
  const simulated = !isRealWhatsApp();
  return ok({
    relances, anniversaires, recompenses, simulated,
    message: simulated
      ? `${relances + anniversaires + recompenses} message(s) préparé(s). Mode démo : enregistrés sans envoi réel WhatsApp.`
      : `${relances + anniversaires + recompenses} message(s) envoyé(s).`,
  });
}
