import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Fidéo Card – Vos clients reviennent. Carte de fidélité digitale au Sénégal.";

export default function Image() {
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
          background: "linear-gradient(135deg, #0f5b3a 0%, #0a3f28 100%)",
          color: "#faf7f0",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              width: 112,
              height: 82,
              borderRadius: 20,
              background: "#faf7f0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
            }}
          >
            <span style={{ color: "#0f5b3a", fontSize: 64, fontWeight: 800, letterSpacing: -2 }}>
              F
            </span>
            <div
              style={{
                position: "absolute",
                top: 12,
                right: 14,
                width: 18,
                height: 18,
                borderRadius: 9999,
                background: "#f2b632",
              }}
            />
          </div>
          <div style={{ display: "flex", fontSize: 46, fontWeight: 700, letterSpacing: -1 }}>
            <span>Fidéo</span>
            <span style={{ color: "#f2b632", marginLeft: 12 }}>Card</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              fontSize: 84,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: -2,
              maxWidth: 980,
            }}
          >
            Vos clients reviennent.
          </div>
          <div style={{ display: "flex", fontSize: 34, color: "#f2b632", fontWeight: 600 }}>
            La carte de fidélité digitale pensée pour le Sénégal
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#d9e4df" }}>
            Numéro de téléphone · WhatsApp · Sans application
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              display: "flex",
              padding: "12px 26px",
              borderRadius: 9999,
              background: "#f2b632",
              color: "#1e2a26",
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            Prête en 5 minutes
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#d9e4df" }}>
            fideo-card.vercel.app
          </div>
        </div>
      </div>
    ),
    size,
  );
}
