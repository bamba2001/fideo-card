import { normalizePhone } from "./security";

/** Texte exact du consentement affiché sous le formulaire de pré-inscription. */
export const CONSENT_TEXT = "J’accepte d’être contacté sur WhatsApp au sujet de Fidéo Card.";

export const METIERS = [
  "Coiffure / Barbier",
  "Restaurant / Fast-food",
  "Pâtisserie / Boulangerie",
  "Boutique / Maroquinerie",
  "Institut de beauté",
  "Car-wash / Pressing",
  "Salle de sport",
  "Autre",
];

export type PreInscriptionValue = {
  commerce: string;
  metier: string;
  telephone: string;
  ville: string;
};

export type PreInscriptionResult =
  | { ok: true; value: PreInscriptionValue }
  | { ok: false; error: string; status: number };

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/**
 * Validation du formulaire de pré-inscription, sans accès base (testable).
 * - piège anti-robot (champ caché `site`) et délai minimal de saisie (`t`, horodatage ms)
 * - téléphone normalisé au format sénégalais +221
 * - consentement obligatoire
 */
export function validatePreInscription(
  input: Record<string, unknown>,
  nowMs: number = Date.now(),
): PreInscriptionResult {
  if (text(input.site, 100)) {
    return { ok: false, error: "Demande refusée.", status: 400 };
  }

  const startedAt = Number(input.t);
  if (!Number.isFinite(startedAt) || startedAt <= 0 || nowMs - startedAt < 2000) {
    return { ok: false, error: "Merci de réessayer dans un instant.", status: 400 };
  }

  const commerce = text(input.commerce, 80);
  if (commerce.length < 2) return { ok: false, error: "Indiquez le nom de votre commerce.", status: 422 };

  const metier = text(input.metier, 60);
  if (!METIERS.includes(metier)) return { ok: false, error: "Choisissez votre métier.", status: 422 };

  const ville = text(input.ville, 80);
  if (ville.length < 2) return { ok: false, error: "Indiquez votre ville ou quartier.", status: 422 };

  const telephone = normalizePhone(text(input.telephone, 25));
  if (!telephone) {
    return { ok: false, error: "Entrez un numéro WhatsApp sénégalais valide (ex. 77 123 45 67).", status: 422 };
  }

  const consent = input.consentement === true || input.consentement === "on" || input.consentement === "true" || input.consentement === "1";
  if (!consent) {
    return { ok: false, error: "Vous devez accepter d’être contacté sur WhatsApp.", status: 422 };
  }

  return { ok: true, value: { commerce, metier, telephone, ville } };
}
