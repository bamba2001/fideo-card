export const instant = false;

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { getMerchantSession } from "@/lib/auth";
import { getProgramBundle } from "@/lib/queries";
import { KitView } from "@/components/app/KitView";

export const metadata = { title: "Kit & QR – Fidéo Card" };

export default async function KitPage() {
  const s = await getMerchantSession();
  if (!s) redirect("/connexion");
  if (s.merchant.statut !== "actif") return null;
  const { merchant } = s;
  const bundle = await getProgramBundle(merchant.id);
  const finalReward = bundle.rewards.find((r) => r.type === "final");

  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") || host.startsWith("127.") ? "http" : "https");
  const url = `${proto}://${host}/c/${merchant.slug}`;

  const qrSvg = await QRCode.toString(url, {
    type: "svg",
    margin: 1,
    width: 240,
    color: { dark: "#0F5B3A", light: "#FAF7F0" },
  });

  const whatsappText = `Bonjour ! 🎉 ${merchant.nom} lance sa carte de fidélité.\n\n${
    finalReward ? `Récompense : ${finalReward.libelle}.` : "Cumulez des avantages à chaque visite."
  }\n\nRecevez votre carte en 10 secondes, sans application, en cliquant ici : ${url}`;

  return (
    <div className="flex flex-col gap-5">
      <div className="no-print">
        <h1 className="text-2xl font-bold text-anthracite sm:text-3xl">Kit & QR code</h1>
        <p className="mt-1 text-sm text-anthracite/60">
          Affichez votre QR code au comptoir : vos clients le scannent et reçoivent leur carte tout de suite.
        </p>
      </div>
      <KitView
        url={url}
        qrSvg={qrSvg}
        merchantNom={merchant.nom}
        rewardLabel={finalReward ? `${finalReward.libelle} — carte à ${bundle.type === "stamps" ? `${bundle.params.tampons} tampons` : `${bundle.params.pointsParTranche} point(s) par ${bundle.params.trancheFcfa} FCFA`}` : "Carte de fidélité"}
        description={bundle.program?.description ?? ""}
        whatsappText={whatsappText}
      />
    </div>
  );
}
