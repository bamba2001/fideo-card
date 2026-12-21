export const instant = false;

import { redirect } from "next/navigation";
import { getMerchantSession } from "@/lib/auth";
import { isRealWhatsApp } from "@/lib/messaging";
import { all } from "@/lib/db";
import { planOf } from "@/lib/plans";
import { getProgramBundle, membersOfSegment } from "@/lib/queries";
import { SEGMENTS, type SegmentKey } from "@/lib/templates";
import { MessagesPanel } from "@/components/app/MessagesPanel";

export const metadata = { title: "Messages – Fidéo Card" };

export default async function MessagesPage() {
  const s = await getMerchantSession();
  if (!s) redirect("/connexion");
  if (s.merchant.statut !== "actif") return null;
  const { merchant, session } = s;
  const plan = planOf(merchant.plan);
  const isOwner = session.role === "merchant" && session.staffRole === "owner";

  const campaigns = await all<{ id: number; nom: string; segment: string; canal: string; message: string; statut: string; nb_envoyes: number; created_at: string }>(
    "SELECT id, nom, segment, canal, message, statut, nb_envoyes, created_at FROM campaigns WHERE merchant_id = ? ORDER BY id DESC LIMIT 20",
    merchant.id,
  );
  const messages = await all<{ id: number; telephone: string; contenu: string; statut: string; modele: string; envoye_le: string }>(
    "SELECT id, telephone, contenu, statut, modele, envoye_le FROM messages WHERE merchant_id = ? ORDER BY id DESC LIMIT 30",
    merchant.id,
  );
  const counts: Record<string, number> = {};
  for (const key of Object.keys(SEGMENTS) as SegmentKey[]) {
    counts[key] = (await membersOfSegment(merchant.id, key, true)).length;
  }
  void getProgramBundle;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-anthracite sm:text-3xl">Messages et relances</h1>
        <p className="mt-1 text-sm text-anthracite/60">
          Faites revenir vos clients : campagnes WhatsApp, calendrier culturel et relances automatiques.
        </p>
      </div>
      <MessagesPanel
        campaigns={campaigns}
        messages={messages}
        counts={counts}
        canCampaigns={isOwner && plan.campagnes}
        canRelances={isOwner && plan.relances}
        planNom={plan.nom}
        simulated={!isRealWhatsApp()}
      />
    </div>
  );
}
