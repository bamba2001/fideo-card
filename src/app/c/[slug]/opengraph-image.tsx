import { ImageResponse } from "next/og";
import { get } from "@/lib/db";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type MerchantCard = { nom: string; ville: string; quartier: string; couleur_primaire: string; couleur_secondaire: string };

/** Image de partage WhatsApp / réseaux pour la carte d’un commerce. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const merchant = await get<MerchantCard>(
    "SELECT nom, ville, quartier, couleur_primaire, couleur_secondaire FROM merchants WHERE slug = ? AND statut = 'actif'",
    slug,
  );

  const nom = merchant?.nom ?? "Fidéo Card";
  const fond = merchant?.couleur_primaire || "#0f5b3a";
  const accent = merchant?.couleur_secondaire || "#f2b632";
  const lieu = merchant ? [merchant.quartier, merchant.ville].filter(Boolean).join(", ") : "Sénégal";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: `linear-gradient(135deg, ${fond} 0%, #10241c 100%)`,
          color: "#faf7f0",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 40, fontWeight: 700 }}>
            <span>Fidéo</span>
            <span style={{ color: accent, marginLeft: 10 }}>Card</span>
          </div>
          <div
            style={{
              display: "flex",
              padding: "10px 24px",
              borderRadius: 9999,
              background: accent,
              color: "#1e2a26",
              fontSize: 24,
              fontWeight: 700,
            }}
          >
            Carte de fidélité
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2, maxWidth: 1000 }}>
            {nom}
          </div>
          <div style={{ display: "flex", fontSize: 32, color: accent, fontWeight: 600 }}>
            {`Votre carte de fidélité${lieu ? ` · ${lieu}` : ""}`}
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#d9e4df" }}>
            Scannez le QR ou entrez votre numéro. Sans application.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              style={{
                width: 52,
                height: 52,
                borderRadius: 9999,
                border: `4px solid ${i < 6 ? accent : "rgba(250,247,240,0.35)"}`,
                background: i < 6 ? accent : "transparent",
                display: "flex",
              }}
            />
          ))}
        </div>
      </div>
    ),
    size,
  );
}
