import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const metadata = {
  title: "Mentions légales – Fidéo Card",
  description: "Identité de l’éditeur et hébergeurs du site Fidéo Card.",
};

export default function MentionsLegalesPage() {
  return (
    <LegalPage title="Mentions légales">
      <LegalSection title="Éditeur">
        <p>
          Fidéo Card — plateforme de carte de fidélité digitale.
          <br />
          Dakar, Sénégal.
          <br />
          Contact :{" "}
          <Link href="/contact" className="font-semibold text-vert underline underline-offset-2">
            page Contact
          </Link>
          .
        </p>
        <p>
          Les informations d’immatriculation (NINEA, RCCM) seront publiées ici dès l’enregistrement
          de la structure.
        </p>
      </LegalSection>

      <LegalSection title="Directeur de la publication">
        <p>L’équipe Fidéo Card, joignable via la page Contact.</p>
      </LegalSection>

      <LegalSection title="Hébergement">
        <ul className="list-disc pl-5">
          <li>Application : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.</li>
          <li>Base de données : Turso (ChiselStrike, Inc.), États-Unis.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Propriété intellectuelle">
        <p>
          Le nom Fidéo Card, le logo, les textes et les illustrations du site sont protégés. Toute
          reproduction sans accord est interdite. Les logos et contenus ajoutés par chaque commerce
          restent sa propriété.
        </p>
      </LegalSection>

      <LegalSection title="Messagerie WhatsApp">
        <p>
          Fidéo Card utilise l’API WhatsApp Business Cloud de Meta pour envoyer les codes de
          connexion et les messages de fidélité. Meta n’est pas l’éditeur du service.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
