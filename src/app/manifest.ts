import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Fidéo Card – Mes cartes de fidélité",
    short_name: "Fidéo Card",
    description: "Vos cartes de fidélité des commerces près de vous. Sans application, sans mot de passe.",
    start_url: "/mes-cartes",
    display: "standalone",
    background_color: "#FAF7F0",
    theme_color: "#0F5B3A",
    lang: "fr",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
