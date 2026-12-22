import QRCode from "qrcode";

/** QR code de la carte de démonstration, généré une fois au build (cache Next). */
export async function demoCardQrDataUrl(): Promise<string> {
  "use cache";
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://fideo-card.vercel.app").replace(/\/$/, "");
  return QRCode.toDataURL(`${baseUrl}/c/salon-awa-coiffure`, {
    margin: 1,
    width: 296,
    color: { dark: "#1e2a26", light: "#ffffff" },
  });
}
