import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const metadata = {
  title: "Politique de confidentialité – Fidéo Card",
  description: "Quelles données Fidéo Card utilise, pourquoi, combien de temps, et vos droits.",
};

export default function ConfidentialitePage() {
  return (
    <LegalPage title="Politique de confidentialité">
      <p>
        Fidéo Card est une plateforme de carte de fidélité digitale éditée à Dakar, Sénégal. Cette
        politique explique quelles données personnelles sont utilisées, dans quel but, et comment
        exercer vos droits.
      </p>

      <LegalSection title="1. Responsable du traitement">
        <p>
          Fidéo Card, Dakar, Sénégal. Pour toute question sur vos données, utilisez la{" "}
          <Link href="/contact" className="font-semibold text-vert underline underline-offset-2">
            page Contact
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="2. Données collectées sur le site vitrine">
        <ul className="list-disc pl-5">
          <li>Formulaire de pré-inscription : nom du commerce, métier, ville ou quartier, numéro WhatsApp, date et texte du consentement.</li>
          <li>Consentement : vous acceptez d’être contacté sur WhatsApp au sujet de Fidéo Card. La case n’est jamais pré-cochée. La date, le texte et le numéro sont enregistrés.</li>
          <li>Mesure d’audience : statistiques de visites sans cookies, sans profil publicitaire et sans suivi individuel.</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. Données utilisées dans l’application">
        <p>Lorsqu’un commerce crée sa carte et que ses clients s’inscrivent :</p>
        <ul className="list-disc pl-5">
          <li>Commerce : nom, métier, téléphone, ville, quartier, logo et couleurs choisis.</li>
          <li>Équipe du commerce : nom, numéro de téléphone, rôle et code PIN chiffré.</li>
          <li>Client : prénom, numéro de téléphone, date de naissance facultative (pour le cadeau d’anniversaire), passages, tampons ou points, récompenses et parrainages.</li>
          <li>Consentement du client pour recevoir des messages WhatsApp, modifiable à tout moment.</li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Finalités et base légale">
        <ul className="list-disc pl-5">
          <li>Créer et gérer la carte de fidélité, les tampons, les points et les récompenses.</li>
          <li>Envoyer les messages WhatsApp demandés : code de connexion, confirmation de passage, relances, anniversaires, récapitulatif hebdomadaire.</li>
          <li>Répondre aux demandes de pré-inscription et de contact.</li>
          <li>Établir des statistiques d’utilisation et prévenir la fraude.</li>
        </ul>
        <p>
          La base légale est le consentement pour les messages et l’exécution du service pour la
          carte de fidélité. Un client peut se désinscrire des messages en répondant STOP ou
          depuis sa carte.
        </p>
      </LegalSection>

      <LegalSection title="5. Durée de conservation">
        <p>
          Les demandes de pré-inscription sont conservées tant que vous n’en demandez pas la
          suppression. Les données de fidélité sont conservées pendant la durée de la relation avec
          le commerce, puis supprimées ou anonymisées sur demande. Les journaux de sécurité sont
          conservés 24 heures pour les essais de connexion et plus longtemps pour les traces
          comptables et les actions sensibles.
        </p>
      </LegalSection>

      <LegalSection title="6. Destinataires et prestataires">
        <ul className="list-disc pl-5">
          <li>Le commerce dont vous êtes client : il voit vos passages, vos tampons et vos coordonnées pour gérer sa carte.</li>
          <li>Meta (WhatsApp Business Cloud API) : envoi des messages WhatsApp.</li>
          <li>Vercel Inc. : hébergement de l’application.</li>
          <li>Turso (ChiselStrike, Inc.) : hébergement de la base de données.</li>
        </ul>
        <p>Les données ne sont jamais vendues.</p>
      </LegalSection>

      <LegalSection title="7. Vos droits">
        <p>
          Vous pouvez demander l’accès à vos données, leur correction ou leur suppression, retirer
          votre consentement et vous opposer à l’utilisation de vos données. Écrivez-nous via la
          page Contact. Vous pouvez aussi saisir l’autorité sénégalaise compétente en matière de
          protection des données personnelles (CDP).
        </p>
      </LegalSection>

      <LegalSection title="8. Cookies">
        <p>
          Fidéo Card n’utilise pas de cookies publicitaires. Le cookie de session sert uniquement à
          maintenir votre connexion. La mesure d’audience fonctionne sans cookies.
        </p>
      </LegalSection>

      <LegalSection title="9. Sécurité">
        <p>
          Les accès sont protégés par des codes à usage unique, des codes PIN chiffrés et une
          limitation des tentatives. Les communications sont chiffrées (HTTPS).
        </p>
      </LegalSection>
    </LegalPage>
  );
}
