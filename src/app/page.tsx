import Link from "next/link";
import { Logo } from "@/components/Logo";
import { demoCardQrDataUrl } from "@/lib/qr-poster";
import { PhoneMockup } from "@/components/PhoneMockup";
import { PreInscriptionForm } from "@/components/PreInscriptionForm";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { Reveal } from "@/components/landing/Reveal";
import { VideoSection } from "@/components/landing/VideoSection";
import { DashboardMock, QrPoster, ScannerMock, WhatsAppChatMock } from "@/components/landing/SceneMocks";
import {
  IconArrowRight,
  IconCard,
  IconChat,
  IconCheck,
  IconGift,
  IconUsers,
} from "@/components/icons";

/* ------------------------------------------------------------------ */
/* Données                                                             */
/* ------------------------------------------------------------------ */

const METIERS = [
  "Coiffure",
  "Barbier",
  "Restaurant",
  "Pâtisserie",
  "Boutique",
  "Maroquinerie",
  "Car-wash",
  "Pressing",
  "Institut de beauté",
  "Salle de sport",
];

const PLANS = [
  {
    name: "Gratuit",
    price: "0",
    unit: "FCFA",
    tagline: "Pour tester avec vos premiers habitués.",
    features: ["1 carte à tampons", "50 clients", "QR code et affiche à imprimer"],
    cta: "Commencer",
    featured: false,
  },
  {
    name: "Starter",
    price: "5 000",
    unit: "FCFA / mois",
    tagline: "Pour envoyer des messages et suivre votre activité.",
    features: [
      "Clients illimités",
      "Campagnes WhatsApp par segment",
      "Tableau de bord complet",
      "Roue gagnante",
      "Export des clients",
    ],
    cta: "Choisir Starter",
    featured: true,
  },
  {
    name: "Pro",
    price: "12 000",
    unit: "FCFA / mois",
    tagline: "Pour relancer automatiquement et gérer plusieurs boutiques.",
    features: [
      "Tout le plan Starter",
      "Relances automatiques : inactifs, anniversaires, récompenses",
      "Récapitulatif hebdomadaire du lundi",
      "Plusieurs boutiques et employés",
    ],
    cta: "Choisir Pro",
    featured: false,
  },
];

const FAQ = [
  {
    q: "Mes clients doivent-ils installer une application ?",
    a: "Non. Ils scannent votre QR code, entrent leur prénom et leur numéro : leur carte s’affiche dans le navigateur. Ils peuvent l’enregistrer sur l’écran d’accueil de leur téléphone s’ils le souhaitent.",
  },
  {
    q: "Faut-il acheter un lecteur ou du matériel ?",
    a: "Non. Votre téléphone, ou celui d’un employé, suffit. On scanne la carte du client avec l’appareil photo, ou on tape simplement son numéro. Aucun matériel à installer.",
  },
  {
    q: "Comment se passe le paiement de l’abonnement ?",
    a: "Par Wave ou Orange Money, sans carte bancaire. Le plan Gratuit reste gratuit, sans limite de durée. Un paiement est activé après vérification par notre équipe. Vous pouvez arrêter à tout moment.",
  },
  {
    q: "Mes employés peuvent-ils utiliser Fidéo Card ?",
    a: "Oui. Chaque employé reçoit son propre code PIN. Chaque passage, annulation ou récompense remise est enregistré à son nom. Le plan Pro ajoute plusieurs boutiques et l’export des clients.",
  },
  {
    q: "Que se passe-t-il si un client ne revient pas ?",
    a: "Il apparaît dans la liste « à relancer » après le délai que vous avez fixé (30 jours par défaut). Vous pouvez lui envoyer le message préparé en un clic, ou laisser le plan Pro le faire chaque matin avec les anniversaires et les récompenses prêtes.",
  },
  {
    q: "Et sans smartphone, ou en wolof ?",
    a: "Le code USSD et la version wolof sont en préparation. En attendant, le client donne son numéro au comptoir et le commerçant lui indique son solde. Le site et l’espace commerçant sont en français.",
  },
  {
    q: "Mes données et celles de mes clients sont-elles protégées ?",
    a: "Oui. La politique de confidentialité explique quelles données sont utilisées. Le consentement pour recevoir des messages est enregistré, et chaque client peut se désinscrire en répondant STOP. Chaque commerce ne voit que ses propres données.",
  },
];

const REGLAGES = [
  {
    icon: IconCard,
    title: "La carte",
    text: "Tampons (10 par défaut) ou points par tranche de FCFA. Votre logo, vos couleurs et le nom de votre récompense.",
  },
  {
    icon: IconGift,
    title: "Les récompenses",
    text: "Récompense finale, paliers intermédiaires, expiration en jours et cadeau d’anniversaire automatique.",
  },
  {
    icon: IconChat,
    title: "Les messages",
    text: "Confirmation de chaque passage, relances des clients inactifs, rappels de récompense et campagnes WhatsApp par segment.",
  },
  {
    icon: IconUsers,
    title: "L’équipe et les boutiques",
    text: "Un code PIN par employé, plusieurs boutiques (plan Pro), journal des actions et export des clients en CSV.",
  },
];

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p
      className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] ${
        light ? "text-or" : "text-vert"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-or" aria-hidden="true" />
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default async function Home() {
  const qrDataUrl = await demoCardQrDataUrl();

  return (
    <div className="relative">
      <LandingHeader />

      <main id="top" className="flex-1 pt-[72px]">
        {/* ============================ HÉRO ============================ */}
        <section className="relative overflow-hidden">
          <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
          <div className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-vert/10 blur-3xl" />
          <div className="pointer-events-none absolute -right-32 top-40 h-[380px] w-[380px] rounded-full bg-or/20 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-24 lg:pt-16">
            <div>
              <Eyebrow>Carte de fidélité digitale · Sénégal</Eyebrow>

              <h1 className="text-balance mt-5 text-[40px] font-bold leading-[1.06] tracking-tight text-anthracite sm:text-5xl lg:text-[64px]">
                Vos clients oublient leur carte papier.{" "}
                <span className="text-vert">Leur téléphone, jamais.</span>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-relaxed text-anthracite/75">
                Au comptoir, le client scanne votre QR code et entre son numéro. À chaque passage,
                son tampon est validé et il reçoit un message WhatsApp. Aucune application à
                installer, aucun lecteur à acheter.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/inscription"
                  className="group inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full bg-vert px-7 py-3.5 text-base font-bold text-creme shadow-xl shadow-vert/30 transition hover:-translate-y-0.5 hover:bg-vert-clair"
                >
                  Créer ma carte
                  <IconArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/c/salon-awa-coiffure"
                  className="inline-flex min-h-[54px] items-center justify-center rounded-full border border-anthracite/15 bg-white/70 px-7 py-3.5 text-base font-semibold text-anthracite backdrop-blur transition hover:-translate-y-0.5 hover:border-vert/40 hover:bg-white"
                >
                  Ouvrir la carte de démonstration
                </Link>
              </div>

              <p className="mt-6 text-sm text-anthracite/65">
                Sans application · Sans carte bancaire · Configurée en 5 minutes
              </p>
            </div>

            <div className="animate-fade-up delay-2 relative px-2 sm:px-8 lg:px-0">
              <PhoneMockup />
            </div>
          </div>

          {/* bandeau des métiers */}
          <div className="relative border-y border-anthracite/8 bg-white/60 py-3.5 backdrop-blur">
            <div className="flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
              <div className="animate-marquee flex w-max shrink-0 items-center gap-10 pr-10" aria-hidden="true">
                {[...METIERS, ...METIERS].map((m, i) => (
                  <span
                    key={`${m}-${i}`}
                    className="flex shrink-0 items-center gap-10 text-xs font-semibold uppercase tracking-[0.18em] text-anthracite/60"
                  >
                    {m}
                    <span className="h-1.5 w-1.5 rounded-full bg-or" />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ======================== AU COMPTOIR ======================== */}
        <section id="fonctionnement" className="relative scroll-mt-20 bg-white/50 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal>
              <div className="max-w-2xl">
                <Eyebrow>Au comptoir</Eyebrow>
                <h2 className="text-balance mt-4 text-3xl font-bold leading-[1.12] tracking-tight text-anthracite sm:text-4xl md:text-[42px]">
                  Trois gestes, dix secondes.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-anthracite/70 sm:text-lg">
                  Tout se passe entre votre téléphone et celui du client. Voici exactement ce que
                  voient le client, votre employé et vous.
                </p>
              </div>
            </Reveal>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                {
                  n: "1",
                  title: "Le client scanne votre QR code",
                  text: "Le QR est affiché au comptoir. Le client arrive sur votre carte, entre son prénom et son numéro : sa carte est créée.",
                  mock: <QrPoster qrDataUrl={qrDataUrl} commerce="Salon Awa Coiffure" />,
                },
                {
                  n: "2",
                  title: "Votre équipe valide le passage",
                  text: "Un scan de la carte ou une simple saisie du numéro. Le tampon s’ajoute tout de suite, avec le nom du client.",
                  mock: <ScannerMock />,
                },
                {
                  n: "3",
                  title: "Le client reçoit son message WhatsApp",
                  text: "Il sait combien de tampons il lui reste. Quand sa récompense est prête, il reçoit aussi le message.",
                  mock: <WhatsAppChatMock />,
                },
              ].map((s, i) => (
                <Reveal key={s.n} delay={i * 90} className="h-full">
                  <article className="flex h-full flex-col rounded-3xl border border-anthracite/8 bg-creme/60 p-5">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-vert text-sm font-bold text-creme">
                        {s.n}
                      </span>
                      <h3 className="text-lg font-bold text-anthracite">{s.title}</h3>
                    </div>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-anthracite/70">{s.text}</p>
                    <div className="mt-5 flex-1">{s.mock}</div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ======================= TABLEAU DE BORD ======================= */}
        <section id="tableau-de-bord" className="relative scroll-mt-20 py-20 sm:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
            <Reveal>
              <DashboardMock />
            </Reveal>
            <Reveal delay={100}>
              <div>
                <Eyebrow>Tableau de bord</Eyebrow>
                <h2 className="text-balance mt-4 text-3xl font-bold leading-[1.12] tracking-tight text-anthracite sm:text-4xl md:text-[42px]">
                  Vous savez enfin qui revient, et qui a disparu.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-anthracite/70 sm:text-lg">
                  Chaque passage est enregistré avec le client, la date et l’employé. Le tableau de
                  bord résume la semaine en quelques chiffres, sans jargon.
                </p>
                <ul className="mt-6 space-y-3.5">
                  {[
                    "Passages du jour, de la semaine et chiffre d’affaires saisi au comptoir.",
                    "Clients à relancer après le délai que vous avez choisi (30 jours par défaut).",
                    "Récompenses prêtes à remettre, clients proches d’un palier et anniversaires du mois.",
                    "Relances automatiques chaque matin avec le plan Pro, ou en un clic à la main.",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3 text-[15px] leading-relaxed text-anthracite/80">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-or text-anthracite">
                        <IconCheck className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/connexion"
                  className="group mt-7 inline-flex min-h-[44px] items-center gap-2 text-sm font-bold text-vert underline decoration-or decoration-2 underline-offset-4 transition hover:text-vert-clair"
                >
                  Accéder à l’espace commerçant
                  <IconArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ========================== RÉGLAGES ========================== */}
        <section id="fonctionnalites" className="relative scroll-mt-20 bg-white/50 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal>
              <div className="max-w-2xl">
                <Eyebrow>Ce que vous réglez</Eyebrow>
                <h2 className="text-balance mt-4 text-3xl font-bold leading-[1.12] tracking-tight text-anthracite sm:text-4xl md:text-[42px]">
                  Votre carte, vos règles.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-anthracite/70 sm:text-lg">
                  Quatre réglages suffisent pour lancer votre programme de fidélité. Tout se
                  modifie après, sans recommencer.
                </p>
              </div>
            </Reveal>

            <div className="mt-12 grid gap-5 sm:grid-cols-2">
              {REGLAGES.map((r, i) => (
                <Reveal key={r.title} delay={(i % 2) * 80} className="h-full">
                  <article className="flex h-full gap-4 rounded-3xl border border-anthracite/8 bg-creme/60 p-6">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-vert/10 text-vert">
                      <r.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="font-bold text-anthracite">{r.title}</h3>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-anthracite/70">{r.text}</p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>

            <p className="mt-8 text-sm leading-relaxed text-anthracite/65">
              En préparation : le code USSD pour les clients sans smartphone, l’assistant vocal en
              wolof et les points automatiques avec Wave et Orange Money.
            </p>
          </div>
        </section>

        {/* ====================== VIDÉO DE PRÉSENTATION ====================== */}
        <VideoSection />

        {/* ============================== TARIFS ============================== */}
        <section id="tarifs" className="relative scroll-mt-20 overflow-hidden py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal>
              <div className="max-w-2xl">
                <Eyebrow>Tarifs</Eyebrow>
                <h2 className="text-balance mt-4 text-3xl font-bold leading-[1.12] tracking-tight text-anthracite sm:text-4xl md:text-[42px]">
                  Trois formules, sans engagement.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-anthracite/70 sm:text-lg">
                  Paiement par Wave ou Orange Money. Un paiement est activé après vérification par
                  notre équipe. Vous changez ou arrêtez quand vous voulez.
                </p>
              </div>
            </Reveal>

            <div className="mt-12 grid items-stretch gap-6 lg:grid-cols-3">
              {PLANS.map((plan, i) => (
                <Reveal key={plan.name} delay={i * 100} className="h-full">
                  <article
                    className={`relative flex h-full flex-col rounded-[28px] p-8 transition duration-300 hover:-translate-y-1 ${
                      plan.featured
                        ? "bg-vert text-creme shadow-2xl shadow-vert/35 ring-1 ring-vert lg:-my-4 lg:py-12"
                        : "border border-anthracite/10 bg-white text-anthracite shadow-sm"
                    }`}
                  >
                    {plan.featured && (
                      <>
                        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-or/25 blur-3xl" />
                        <span className="absolute right-8 top-0 -translate-y-1/2 rounded-full bg-or px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-anthracite shadow-lg">
                          Le plus choisi
                        </span>
                      </>
                    )}
                    <h3 className={`text-lg font-bold ${plan.featured ? "text-or" : "text-anthracite"}`}>
                      {plan.name}
                    </h3>
                    <p className={`mt-1 text-sm ${plan.featured ? "text-creme/75" : "text-anthracite/65"}`}>
                      {plan.tagline}
                    </p>
                    <div className="mt-6 flex items-end gap-2">
                      <span className="text-5xl font-bold tracking-tight">{plan.price}</span>
                      <span className={`pb-1.5 text-sm font-medium ${plan.featured ? "text-creme/75" : "text-anthracite/65"}`}>
                        {plan.unit}
                      </span>
                    </div>

                    <ul className="mt-7 flex flex-1 flex-col gap-3">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-3 text-[15px]">
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                              plan.featured ? "bg-or text-anthracite" : "bg-vert/10 text-vert"
                            }`}
                          >
                            <IconCheck className="h-3 w-3" strokeWidth={3} />
                          </span>
                          <span className={plan.featured ? "text-creme/90" : "text-anthracite/80"}>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <Link
                      href="/inscription"
                      className={`mt-8 inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-6 py-3 text-[15px] font-bold transition hover:-translate-y-0.5 ${
                        plan.featured
                          ? "bg-or text-anthracite shadow-lg shadow-or/25 hover:bg-or-clair"
                          : "border border-anthracite/15 bg-creme text-anthracite hover:border-vert/40 hover:bg-vert hover:text-creme"
                      }`}
                    >
                      {plan.cta}
                      <IconArrowRight className="h-4 w-4" />
                    </Link>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ========================== PRÉ-INSCRIPTION ========================== */}
        <section id="preinscription" className="relative scroll-mt-20 py-8 sm:py-12">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal>
              <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-vert to-vert-fonce p-6 shadow-2xl shadow-vert/30 sm:p-10 lg:p-14">
                <div className="bg-grid-light pointer-events-none absolute inset-0 opacity-60" />
                <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-or/25 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-vert-clair/60 blur-3xl" />

                <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-14">
                  <div>
                    <Eyebrow light>Parlons de votre commerce</Eyebrow>
                    <h2 className="text-balance mt-4 text-3xl font-bold leading-[1.1] tracking-tight text-creme sm:text-4xl">
                      Créez votre carte <span className="text-or">avec notre équipe</span>.
                    </h2>
                    <p className="mt-5 max-w-md text-base leading-relaxed text-creme/80 sm:text-lg">
                      Laissez le nom de votre commerce et votre numéro WhatsApp. Nous vous
                      rappelons pour configurer votre carte, votre QR code et votre première
                      récompense — généralement sous 24 h ouvrées.
                    </p>
                    <ul className="mt-6 space-y-2.5">
                      {[
                        "Échange sur WhatsApp ou par appel, en français",
                        "QR code et affiche prêts à imprimer",
                        "Premier passage validé avec vous",
                      ].map((item) => (
                        <li key={item} className="flex items-center gap-3 text-[15px] text-creme/90">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-or text-anthracite">
                            <IconCheck className="h-3 w-3" strokeWidth={3} />
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-6 text-sm text-creme/70">
                      Vous préférez commencer seul ?{" "}
                      <Link href="/inscription" className="font-semibold text-or underline underline-offset-4 hover:text-or-clair">
                        Ouvrir mon compte
                      </Link>
                    </p>
                  </div>

                  <PreInscriptionForm />
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================================ FAQ ================================ */}
        <section id="faq" className="relative scroll-mt-20 py-20 sm:py-24">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <Reveal>
              <div className="text-center">
                <Eyebrow>Questions fréquentes</Eyebrow>
                <h2 className="text-balance mt-4 text-3xl font-bold leading-[1.12] tracking-tight text-anthracite sm:text-4xl">
                  Ce qu’on nous demande le plus.
                </h2>
              </div>
            </Reveal>

            <div className="mt-10 space-y-3">
              {FAQ.map((item, i) => (
                <Reveal key={item.q} delay={i * 50}>
                  <details className="faq group rounded-2xl border border-anthracite/8 bg-white px-6 shadow-sm transition open:border-vert/25 open:shadow-lg open:shadow-vert/5">
                    <summary className="flex min-h-[64px] items-center justify-between gap-4 py-4 text-left text-[16px] font-semibold text-anthracite sm:text-[17px]">
                      {item.q}
                      <span className="chevron flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-vert/8 text-vert transition group-open:bg-or group-open:text-anthracite">
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          aria-hidden="true"
                        >
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </span>
                    </summary>
                    <div className="answer pb-5 pr-10 text-[15px] leading-relaxed text-anthracite/75">
                      {item.a}
                    </div>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* ============================== PIED DE PAGE ============================== */}
      <footer className="relative overflow-hidden border-t border-anthracite/8 bg-creme">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_70%)]" />
        <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-8 md:flex-row">
            <div className="max-w-sm">
              <Logo />
              <p className="mt-4 text-sm leading-relaxed text-anthracite/70">
                La carte de fidélité digitale des commerces de proximité au Sénégal. Le client
                scanne, le commerçant valide, WhatsApp fait le reste.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-vert/8 px-3 py-1 text-xs font-semibold text-vert ring-1 ring-vert/15">
                  <span className="h-1.5 w-1.5 rounded-full bg-or" /> WhatsApp
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-vert/8 px-3 py-1 text-xs font-semibold text-vert ring-1 ring-vert/15">
                  <span className="h-1.5 w-1.5 rounded-full bg-or" /> Wave · Orange Money
                </span>
              </div>
            </div>
            <div className="grid w-full grid-cols-2 gap-8 md:w-auto md:grid-cols-3">
              <nav aria-label="Produit" className="flex flex-col items-start gap-1 text-sm text-anthracite/70">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-anthracite/60">Produit</p>
                <a href="#fonctionnement" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Fonctionnement</a>
                <a href="#tableau-de-bord" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Tableau de bord</a>
                <a href="#fonctionnalites" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Réglages</a>
                <a href="#tarifs" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Tarifs</a>
              </nav>
              <nav aria-label="Accès" className="flex flex-col items-start gap-1 text-sm text-anthracite/70">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-anthracite/60">Accès</p>
                <Link href="/bons-plans" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Bons plans</Link>
                <Link href="/demo" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Démonstration</Link>
                <Link href="/mes-cartes" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Mes cartes</Link>
                <Link href="/connexion" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Connexion</Link>
                <Link href="/inscription" className="inline-flex min-h-[40px] items-center font-semibold text-vert transition hover:text-vert-clair">
                  Inscription
                </Link>
              </nav>
              <nav aria-label="Aide" className="flex flex-col items-start gap-1 text-sm text-anthracite/70">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-anthracite/60">Aide</p>
                <a href="#faq" className="inline-flex min-h-[40px] items-center transition hover:text-vert">FAQ</a>
                <a href="#preinscription" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Être rappelé</a>
                <Link href="/contact" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Contact</Link>
              </nav>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-3 border-t border-anthracite/8 pt-6 text-xs text-anthracite/65 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Fidéo Card · Dakar, Sénégal · Français (wolof bientôt)</p>
            <nav aria-label="Informations légales" className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <Link href="/conditions" className="transition hover:text-vert">Conditions</Link>
              <Link href="/confidentialite" className="transition hover:text-vert">Confidentialité</Link>
              <Link href="/mentions-legales" className="transition hover:text-vert">Mentions légales</Link>
              <Link href="/contact" className="transition hover:text-vert">Contact</Link>
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
