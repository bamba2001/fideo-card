import { fail, ok } from "@/lib/api";
import { audit, getActiveMerchantSession } from "@/lib/auth";
import { get, now, run } from "@/lib/db";
import { isRealWhatsApp, sendMessage } from "@/lib/messaging";
import { planOf } from "@/lib/plans";
import { membersOfSegment } from "@/lib/queries";
import { SEGMENTS, type SegmentKey } from "@/lib/templates";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const s = await getActiveMerchantSession();
  if (!s.ok) return fail(s.error, s.status);
  if (s.session.role === "merchant" && s.session.staffRole !== "owner") return fail("Seul le propriétaire peut envoyer des messages.", 403);
  const { merchant } = s;
  const plan = planOf(merchant.plan);
  if (!plan.campagnes) {
    return fail("Les campagnes WhatsApp sont disponibles à partir du plan Starter.", 403);
  }

  const { id } = await ctx.params;
  const campaign = await get<{ id: number; nom: string; segment: string; canal: string; message: string; statut: string }>(
    "SELECT * FROM campaigns WHERE id = ? AND merchant_id = ?", Number(id), merchant.id,
  );
  if (!campaign) return fail("Campagne introuvable.", 404);
  if (campaign.statut === "envoye") return fail("Cette campagne a déjà été envoyée.", 409);

  const segment = campaign.segment as SegmentKey;
  if (!(segment in SEGMENTS)) return fail("Segment invalide.", 422);
  const recipients = await membersOfSegment(merchant.id, segment, true);
  if (recipients.length === 0) return fail("Aucun client dans ce segment pour le moment.", 422);

  let sent = 0;
  for (const c of recipients) {
    const body = campaign.message
      .replaceAll("{prenom}", c.prenom)
      .replaceAll("{commerce}", merchant.nom)
      .replaceAll("{offre}", "notre offre du moment");
    const r = await sendMessage({
      to: c.telephone, body, merchantId: merchant.id, customerId: null, modele: "campagne",
      canal: campaign.canal === "whatsapp" ? "whatsapp" : campaign.canal === "sms" ? "sms" : "pwa",
    });
    if (r.statut !== "echec") sent++;
  }
  await run("UPDATE campaigns SET statut = 'envoye', nb_envoyes = ?, planifie_le = ? WHERE id = ?", sent, now(), campaign.id);
  await audit(merchant.id, s.user.nom, "envoi_campagne", "campaign", { id: campaign.id, envoyes: sent });

  const simulated = !isRealWhatsApp();
  return ok({
    envoyes: sent,
    simulated,
    message: simulated
      ? `Campagne prête pour ${sent} client(s). Mode démo : les messages sont enregistrés sans envoi réel WhatsApp.`
      : `Campagne envoyée à ${sent} client(s).`,
  });
}
