import { run } from "./db";

export type Canal = "whatsapp" | "sms" | "pwa";

export type MsgInput = {
  to: string;
  body: string;
  merchantId?: number | null;
  customerId?: number | null;
  modele?: string;
  canal?: Canal;
};

/** Vrai si les identifiants WhatsApp Business Cloud API sont configurés. */
export function isRealWhatsApp(): boolean {
  return Boolean(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
}

/**
 * Fournisseur de messages.
 * - Sans identifiants WhatsApp : le message est enregistré avec le statut « simule ».
 * - Avec WHATSAPP_TOKEN + WHATSAPP_PHONE_NUMBER_ID : envoi réel via l'API Meta.
 *   (Les numéros doivent être approuvés par Meta pour recevoir des messages hors fenêtre 24 h.)
 */
export async function sendMessage(input: MsgInput): Promise<{ id: number; statut: "envoye" | "simule" | "echec" }> {
  const canal = input.canal ?? "whatsapp";
  let statut: "envoye" | "simule" | "echec" = "simule";
  let cout = 0;

  if (canal === "whatsapp" && isRealWhatsApp()) {
    try {
      const res = await fetch(
        `https://graph.facebook.com/v21.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: input.to.replace("+", ""),
            type: "text",
            text: { body: input.body },
          }),
        },
      );
      statut = res.ok ? "envoye" : "echec";
      cout = res.ok ? 5 : 0;
    } catch {
      statut = "echec";
    }
  }

  const r = await run(
    `INSERT INTO messages (customer_id, merchant_id, canal, modele, contenu, telephone, statut, cout, envoye_le)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    input.customerId ?? null, input.merchantId ?? null, canal, input.modele ?? "", input.body, input.to, statut, cout,
    new Date().toISOString(),
  );
  return { id: r.lastInsertRowid, statut };
}

/* ---------------- Modèles de messages (section 17 du cahier des charges) ---------------- */

export function msgBienvenue(commerce: string, prenom: string): string {
  return `Bienvenue chez ${commerce} ${prenom} ! Votre carte est prête. Votre premier tampon est déjà ajouté.`;
}
export function msgPassage(commerce: string, reste: string | number, recompense: string): string {
  return `+1 passage chez ${commerce} ! Plus que ${reste} avant ${recompense}.`;
}
export function msgRecompensePrete(prenom: string, recompense: string, commerce: string): string {
  return `Bravo ${prenom} ! ${recompense} vous attend chez ${commerce}.`;
}
export function msgRecompenseUtilisee(prenom: string, recompense: string, commerce: string): string {
  return `C'est fait ${prenom} ! Votre ${recompense} chez ${commerce} a été utilisée. Merci de votre fidélité.`;
}
export function msgInactif(prenom: string, commerce: string, offre: string): string {
  return `Ça fait un moment, ${prenom} ! Passez chez ${commerce}, ${offre} vous attend.`;
}
export function msgAnniversaire(prenom: string, cadeau: string, commerce: string): string {
  return `Joyeux anniversaire ${prenom} ! ${cadeau} vous est offert cette semaine chez ${commerce}.`;
}
export function msgExpiration(prenom: string, recompense: string, commerce: string, date: string): string {
  return `Votre ${recompense} chez ${commerce} expire le ${date}. ${prenom}, passez vite en profiter !`;
}
export function msgRecap(merchantNom: string, passages: number, nouveaux: number, aRisque: number): string {
  return `Fidéo Card – ${merchantNom} : cette semaine, ${passages} passages, ${nouveaux} nouveaux clients, ${aRisque} clients à relancer.`;
}
