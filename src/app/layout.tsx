import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const siteUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://fideo-card.vercel.app").replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Fidéo Card – Vos clients reviennent.",
  description:
    "La carte de fidélité digitale pensée pour le Sénégal : numéro de téléphone, WhatsApp et paiement mobile. Sans application. Prête en 5 minutes.",
  keywords: [
    "carte de fidélité",
    "Sénégal",
    "WhatsApp",
    "commerce de proximité",
    "fidélisation",
    "Dakar",
    "Fidéo Card",
  ],
  openGraph: {
    title: "Fidéo Card – Vos clients reviennent.",
    description:
      "La carte de fidélité digitale pensée pour le Sénégal. Sans application, prête en 5 minutes.",
    locale: "fr_SN",
    type: "website",
    siteName: "Fidéo Card",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "Fidéo Card – Vos clients reviennent.",
    description:
      "La carte de fidélité digitale pensée pour le Sénégal. Sans application, prête en 5 minutes.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f5b3a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${poppins.variable} h-full antialiased`}>
      <head>
        <noscript>
          <style>{`.reveal{opacity:1 !important;transform:none !important}`}</style>
        </noscript>
      </head>
      <body className="flex min-h-full flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
