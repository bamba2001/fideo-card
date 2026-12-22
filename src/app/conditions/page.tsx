import { LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const metadata = {
  title: "Conditions d’utilisation – Fidéo Card",
  description: "Conditions générales d’utilisation de Fidéo Card : offres, abonnements, résiliation et responsabilités.",
};

export default function ConditionsPage() {
  return (
    <LegalPage title="Conditions générales d’utilisation">
      <p>
        Les présentes conditions encadrent l’utilisation de Fidéo Card, plateforme de carte de
        fidélité digitale accessible à l’adresse fideo-card.vercel.app. En créant un compte, vous
        acceptez ces conditions.
      </p>

      <LegalSection title="1. Service">
        <p>
          Fidéo Card permet à un commerce de créer une carte de fidélité digitale (tampons, points,
          récompenses), de faire scanner ses clients par QR code ou numéro de téléphone, d’envoyer
          des messages WhatsApp de suivi et de consulter un tableau de bord.
        </p>
      </LegalSection>

      <LegalSection title="2. Compte commerce">
        <p>
          Vous devez fournir des informations exactes et garder la confidentialité de vos accès
          (code WhatsApp, code PIN de l’équipe). Vous êtes responsable des actions faites avec votre
          compte et de la collecte du consentement de vos clients avant de leur envoyer des
          messages.
        </p>
      </LegalSection>

      <LegalSection title="3. Offres et tarifs">
        <ul className="list-disc pl-5">
          <li>Gratuit : 0 FCFA, une carte à tampons et jusqu’à 50 clients.</li>
          <li>Starter : 5 000 FCFA par mois, clients illimités, campagnes WhatsApp et tableau de bord.</li>
          <li>Pro : 12 000 FCFA par mois, relances automatiques, roue gagnante, plusieurs boutiques et employés, export des clients.</li>
        </ul>
        <p>
          Les paiements se font par Wave ou Orange Money. Un paiement est activé après vérification
          par l’équipe Fidéo Card. Les tarifs peuvent évoluer ; toute modification est annoncée
          avant le prochain paiement.
        </p>
      </LegalSection>

      <LegalSection title="4. Usage acceptable">
        <p>
          Il est interdit d’envoyer des messages non sollicités, d’utiliser Fidéo Card pour une
          activité illégale ou trompeuse, ou de porter atteinte au service. Fidéo Card peut
          suspendre un commerce en cas d’abus, de non-paiement ou de fraude. Les données restent
          accessibles au commerce concerné sur demande.
        </p>
      </LegalSection>

      <LegalSection title="5. Disponibilité et responsabilité">
        <p>
          Fidéo Card fait son possible pour assurer la disponibilité du service. Le service dépend
          de prestataires tiers (hébergement, base de données, WhatsApp). Fidéo Card ne peut pas
          garantir une disponibilité sans interruption ni être tenue responsable des pertes
          indirectes. Les clients et leurs données appartiennent au commerce.
        </p>
      </LegalSection>

      <LegalSection title="6. Données personnelles">
        <p>
          Les données sont traitées comme décrit dans la politique de confidentialité, accessible
          depuis toutes les pages.
        </p>
      </LegalSection>

      <LegalSection title="7. Résiliation">
        <p>
          Le commerce peut arrêter son abonnement à tout moment : le plan gratuit reste disponible
          sans engagement. La suppression du compte et des données peut être demandée via la page
          Contact.
        </p>
      </LegalSection>

      <LegalSection title="8. Droit applicable">
        <p>
          Les présentes conditions sont soumises au droit sénégalais. En cas de litige, les parties
          cherchent d’abord une solution amiable.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
