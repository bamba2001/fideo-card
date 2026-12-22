import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/legal/LegalPage";

export const metadata = {
  title: "Contact – Fidéo Card",
  description: "Contacter l’équipe Fidéo Card pour créer votre carte de fidélité ou poser une question.",
};

function contactWhatsApp(): string | null {
  const raw = (process.env.NEXT_PUBLIC_CONTACT_WHATSAPP ?? "").replace(/\D/g, "");
  return raw.length >= 9 ? raw : null;
}

export default function ContactPage() {
  const wa = contactWhatsApp();

  return (
    <LegalPage title="Contact">
      <p>
        Une question, une démo ou l’envie de créer votre carte de fidélité ? L’équipe Fidéo Card
        vous répond sur WhatsApp.
      </p>

      <LegalSection title="Être rappelé">
        <p>
          Remplissez le formulaire de rappel sur la page d’accueil : nom du commerce, métier,
          téléphone WhatsApp et ville. Nous vous contactons généralement sous 24 h ouvrées.
        </p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/#preinscription"
            className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-vert px-6 py-3 text-sm font-bold text-creme shadow-lg shadow-vert/25 transition hover:bg-vert-clair"
          >
            Demander un rappel
          </Link>
          {wa && (
            <a
              href={`https://wa.me/${wa}?text=${encodeURIComponent("Bonjour Fidéo Card, je souhaite des informations.")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-vert/30 bg-white px-6 py-3 text-sm font-semibold text-vert transition hover:border-vert hover:bg-vert/5"
            >
              Parler à l’équipe sur WhatsApp
            </a>
          )}
        </div>
      </LegalSection>

      <LegalSection title="Vous avez déjà un commerce sur Fidéo Card ?">
        <p>
          Connectez-vous avec votre numéro WhatsApp. Pour toute question sur les paiements, la
          facturation ou la suspension d’un compte, passez par le formulaire de rappel en précisant
          le nom de votre commerce.
        </p>
        <Link href="/connexion" className="font-semibold text-vert underline underline-offset-2">
          Se connecter
        </Link>
      </LegalSection>

      <LegalSection title="Données personnelles">
        <p>
          Pour demander l’accès, la correction ou la suppression de vos données, indiquez-le dans
          votre message. Voir la{" "}
          <Link href="/confidentialite" className="font-semibold text-vert underline underline-offset-2">
            politique de confidentialité
          </Link>
          .
        </p>
      </LegalSection>
    </LegalPage>
  );
}
