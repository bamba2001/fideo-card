import Link from "next/link";
import { Logo } from "@/components/Logo";
import { PhoneMockup } from "@/components/PhoneMockup";
import { PreInscriptionForm } from "@/components/PreInscriptionForm";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { Reveal } from "@/components/landing/Reveal";
import { VideoSection } from "@/components/landing/VideoSection";
import {
  BeforeAfterIllustration,
  CounterIllustration,
  DashboardIllustration,
  FeatureArt,
  RoleIllustration,
  StepIllustration,
} from "@/components/Illustrations";
import {
  IconArrowRight,
  IconCalendar,
  IconCard,
  IconChart,
  IconChat,
  IconCheck,
  IconGift,
  IconGrowth,
  IconMap,
  IconMic,
  IconOffline,
  IconPhone,
  IconPlay,
  IconQr,
  IconScan,
  IconShield,
  IconSpark,
  IconStar,
  IconStore,
  IconUser,
  IconWallet,
} from "@/components/icons";

/* ------------------------------------------------------------------ */
/* Données                                                             */
/* ------------------------------------------------------------------ */

const FEATURES = [
  {
    icon: IconCard,
    title: "Cartes sur mesure",
    text: "Tampons, points, paliers VIP et cashback. Votre logo, vos couleurs, vos récompenses, et un cadeau d’anniversaire automatique.",
    tag: "Modèles prêts par métier",
  },
  {
    icon: IconQr,
    title: "Distribution simple",
    text: "QR code, lien d’inscription, plaque NFC et kit à imprimer : affiche, chevalet et story Instagram.",
    tag: "Kit à imprimer",
  },
  {
    icon: IconPhone,
    title: "Inscription en 10 secondes",
    text: "Le client entre son numéro de téléphone. Pas de mot de passe, pas d’application à télécharger.",
    tag: "Zéro friction",
  },
  {
    icon: IconChat,
    title: "Messages et relances",
    text: "WhatsApp, SMS et notifications. Relances automatiques des clients inactifs, anniversaires et offres programmées.",
    tag: "WhatsApp d’abord",
  },
  {
    icon: IconGrowth,
    title: "Croissance",
    text: "Parrainage, roue gagnante, coupon de première visite et annuaire des bons plans.",
    tag: "Plus de visites",
  },
  {
    icon: IconChart,
    title: "Pilotage",
    text: "Tableau de bord, segments (VIP, nouveaux, à risque), export des clients, plusieurs boutiques et plusieurs employés.",
    tag: "Vos chiffres clés",
  },
];

const INNOVATIONS = [
  {
    icon: IconMic,
    title: "Assistant vocal",
    text: "Envoyez un vocal en wolof ou en français sur WhatsApp : « Combien de clients cette semaine ? » La réponse arrive.",
    status: "Bientôt",
    tone: "gold",
  },
  {
    icon: IconWallet,
    title: "Points via Wave et Orange Money",
    text: "Le client paie, ses points arrivent sans scan.",
    status: "En étude",
    tone: "muted",
  },
  {
    icon: IconOffline,
    title: "Sans smartphone",
    text: "Le code USSD est en préparation : le client consultera ses points sans smartphone.",
    status: "Bientôt",
    tone: "gold",
  },
  {
    icon: IconCalendar,
    title: "Calendrier culturel",
    text: "Campagnes prêtes pour Tabaski, Korité, Magal, Gamou et la rentrée.",
    status: "Bientôt",
    tone: "gold",
  },
  {
    icon: IconGift,
    title: "Cadeaux diaspora",
    text: "Un proche à l’étranger offre un crédit à sa famille au Sénégal.",
    status: "Bientôt",
    tone: "gold",
  },
  {
    icon: IconMap,
    title: "Fidéo Club de quartier",
    text: "Une carte commune à plusieurs commerces, avec points croisés.",
    status: "Bientôt",
    tone: "gold",
  },
  {
    icon: IconSpark,
    title: "Conseiller IA",
    text: "« Vos clients du jeudi ne reviennent pas : voici l’offre à envoyer. »",
    status: "Bientôt",
    tone: "gold",
  },
  {
    icon: IconShield,
    title: "Antifraude",
    text: "QR qui change à chaque minute, plafond de tampons par jour, annulation de passage sous 10 minutes et journal des actions.",
    status: "Inclus",
    tone: "gold",
  },
];

const STEPS = [
  {
    n: "1",
    title: "Créez votre carte",
    text: "Logo, couleurs, récompense. Cinq minutes suffisent.",
    detail: "Tampons, points ou paliers VIP, avec un modèle prêt pour votre métier.",
  },
  {
    n: "2",
    title: "Affichez votre QR code",
    text: "Vos clients le scannent et reçoivent leur carte.",
    detail: "Affiche, chevalet, autocollant et story Instagram prêts à imprimer.",
  },
  {
    n: "3",
    title: "Validez chaque passage",
    text: "Un scan, le tampon est ajouté et le client est prévenu sur WhatsApp.",
    detail: "Ou saisissez simplement le numéro du client. Si le réseau coupe, réessayez dès qu’il revient.",
  },
];

const PLANS = [
  {
    name: "Gratuit",
    price: "0",
    unit: "FCFA",
    tagline: "Pour tester avec votre premier quartier.",
    features: ["1 carte à tampons", "50 clients", "Kit QR à imprimer"],
    cta: "Commencer",
    featured: false,
  },
  {
    name: "Starter",
    price: "5 000",
    unit: "FCFA / mois",
    tagline: "Pour faire revenir vos clients, chaque jour.",
    features: [
      "Clients illimités",
      "Messages WhatsApp automatiques",
      "Tableau de bord",
      "Kit QR à imprimer",
    ],
    cta: "Choisir Starter",
    featured: true,
  },
  {
    name: "Pro",
    price: "12 000",
    unit: "FCFA / mois",
    tagline: "Pour faire grandir votre commerce.",
    features: [
      "Tout le plan Starter",
      "Relances, anniversaires et segments",
      "Roue gagnante",
      "Plusieurs boutiques et employés",
      "Export des clients",
    ],
    cta: "Choisir Pro",
    featured: false,
  },
];

const FAQ = [
  {
    q: "Mes clients doivent-ils installer une application ?",
    a: "Non. Ils scannent le QR code, entrent leur numéro et leur carte s’affiche directement. Ils peuvent l’ajouter à leur écran d’accueil s’ils le souhaitent.",
  },
  {
    q: "Et sans smartphone ?",
    a: "Le code USSD est en préparation. En attendant, le client donne son numéro au comptoir et le commerçant lui indique son solde.",
  },
  {
    q: "Comment je règle l’abonnement ?",
    a: "Par Wave ou Orange Money, sans carte bancaire. Le plan gratuit reste gratuit, sans limite de durée et sans engagement.",
  },
  {
    q: "Est-ce que ça marche si le réseau est faible ?",
    a: "Oui. Fidéo Card est léger : il fonctionne sur un téléphone d’entrée de gamme et une connexion lente. Si le réseau coupe pendant un scan, réessayez dès qu’il revient : rien n’est perdu.",
  },
  {
    q: "Combien de temps pour créer ma carte ?",
    a: "Cinq minutes. Choisissez un modèle prêt pour votre métier (coiffure, restaurant, boutique…), mettez votre logo et le nom de votre récompense. L’aperçu de la carte se met à jour en direct.",
  },
  {
    q: "Mes données et celles de mes clients sont-elles protégées ?",
    a: "Oui. La politique de confidentialité explique quelles données sont utilisées. Le consentement pour recevoir des messages est explicite et enregistré, et chaque client peut se désinscrire à tout moment en répondant STOP. Chaque commerce ne voit que ses propres données.",
  },
];

const ROLES = [
  {
    kind: "client" as const,
    icon: IconUser,
    who: "Le client",
    title: "Pas d’application, pas de mot de passe",
    text: "Il scanne le QR code du commerce, donne son numéro et sa carte s’ouvre tout de suite. Ses tampons et sa récompense restent dans son téléphone.",
  },
  {
    kind: "staff" as const,
    icon: IconScan,
    who: "L’employé",
    title: "Un scan, un tampon, terminé",
    text: "Au comptoir, il scanne le QR du client ou tape son numéro. Le tampon s’ajoute, le message WhatsApp part. Si le réseau coupe, il réessaie dès qu’il revient.",
  },
  {
    kind: "owner" as const,
    icon: IconStore,
    who: "Le patron",
    title: "Il voit tout, depuis son téléphone",
    text: "Tableau de bord simple : passages du jour, clients à relancer, récompenses prêtes. Les relances partent avec un modèle prêt à l’emploi.",
  },
];

const PROFILES = [
  {
    name: "Salon Awa Coiffure",
    metier: "Coiffure · Médina, Dakar (exemple)",
    quote: "Avant, on notait les tampons sur des cartons qui se perdaient. Aujourd’hui, Awa voit chaque passage et relance ses clientes avant qu’elles oublient. Les rendez-vous reviennent tout seuls.",
  },
  {
    name: "Chez Fatou Restaurant",
    metier: "Restauration · Point E (exemple)",
    quote: "Le message de bienvenue sur WhatsApp amuse les clients. Le vendredi, la file s’allonge et les habitués sont les premiers à revenir.",
  },
  {
    name: "Barber King",
    metier: "Barbier · Thiès (exemple)",
    quote: "Un employé scanne en deux secondes entre deux coupes. Je suis mes chiffres depuis mon téléphone, même quand je ne suis pas au salon.",
  },
];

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

/* ------------------------------------------------------------------ */
/* Petits composants                                                   */
/* ------------------------------------------------------------------ */

function Pill({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] ${
        light ? "bg-white/10 text-or ring-1 ring-white/15" : "bg-vert/8 text-vert ring-1 ring-vert/15"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-or" />
      {children}
    </span>
  );
}

function SectionHeader({
  pill,
  title,
  text,
  light = false,
}: {
  pill: string;
  title: React.ReactNode;
  text?: string;
  light?: boolean;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <Pill light={light}>{pill}</Pill>
      <h2
        className={`text-balance mt-5 text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl md:text-[44px] ${
          light ? "text-creme" : "text-anthracite"
        }`}
      >
        {title}
      </h2>
      {text && (
        <p
          className={`mt-4 text-base leading-relaxed sm:text-lg ${
            light ? "text-creme/70" : "text-anthracite/65"
          }`}
        >
          {text}
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function Home() {
  return (
    <div className="relative">
      <LandingHeader />

      <main id="top" className="flex-1 pt-[72px]">
        {/* ============================ HÉRO ============================ */}
        <section className="relative overflow-hidden">
          <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
          <div className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-vert/10 blur-3xl" />
          <div className="pointer-events-none absolute -right-32 top-40 h-[380px] w-[380px] rounded-full bg-or/20 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-28 lg:pt-20">
            <div>
              <div className="animate-fade-up">
                <Pill>Pensé pour le Sénégal</Pill>
              </div>

              <h1 className="animate-fade-up delay-1 text-balance mt-6 text-[44px] font-bold leading-[1.04] tracking-tight text-anthracite sm:text-6xl lg:text-[72px]">
                Vos clients{" "}
                <span className="relative inline-block text-vert">
                  reviennent.
                  <svg
                    className="absolute -bottom-2 left-0 h-3 w-full text-or sm:-bottom-3 sm:h-4"
                    viewBox="0 0 220 14"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 10C45 4 120 2 217 8"
                      stroke="currentColor"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="animate-fade-up delay-2 mt-7 max-w-xl text-lg leading-relaxed text-anthracite/70 sm:text-xl">
                La carte de fidélité digitale qui marche avec le{" "}
                <strong className="font-semibold text-anthracite">numéro de téléphone</strong>,{" "}
                <strong className="font-semibold text-anthracite">WhatsApp</strong> et le{" "}
                <strong className="font-semibold text-anthracite">paiement mobile</strong>. Sans
                application. Prête en 5 minutes.
              </p>

              <div className="animate-fade-up delay-3 mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/inscription"
                  className="group inline-flex min-h-[56px] items-center justify-center gap-2 rounded-full bg-vert px-7 py-4 text-base font-bold text-creme shadow-xl shadow-vert/30 transition hover:-translate-y-0.5 hover:bg-vert-clair"
                >
                  Créer ma carte gratuitement
                  <IconArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/c/salon-awa-coiffure"
                  className="inline-flex min-h-[56px] items-center justify-center gap-3 rounded-full border border-anthracite/15 bg-white/70 px-7 py-4 text-base font-semibold text-anthracite backdrop-blur transition hover:-translate-y-0.5 hover:border-vert/40 hover:bg-white"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-or text-anthracite">
                    <IconPlay className="ml-0.5 h-3.5 w-3.5" />
                  </span>
                  Voir la démo
                </Link>
              </div>

              <ul className="animate-fade-up delay-4 mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-anthracite/70">
                {[
                  "Sans application",
                  "Sans carte bancaire",
                  "Français (wolof bientôt)",
                  "Prêt en 5 minutes",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-vert/10 text-vert">
                      <IconCheck className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="animate-fade-up delay-2 relative px-2 sm:px-8 lg:px-0">
              <PhoneMockup />
            </div>
          </div>

          {/* bandeau des métiers */}
          <div className="relative border-y border-anthracite/8 bg-white/60 py-4 backdrop-blur">
            <div className="flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
              <div className="animate-marquee flex w-max shrink-0 items-center gap-10 pr-10" aria-hidden="true">
                {[...METIERS, ...METIERS].map((m, i) => (
                  <span
                    key={`${m}-${i}`}
                    className="flex shrink-0 items-center gap-10 text-sm font-semibold uppercase tracking-[0.18em] text-anthracite/45"
                  >
                    {m}
                    <span className="h-1.5 w-1.5 rounded-full bg-or" />
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ====================== VIDÉO DE PRÉSENTATION ====================== */}
        <VideoSection />

        {/* ========================= COMPRENDRE ========================= */}
        <section className="relative py-20 sm:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
            <Reveal>
              <div>
                <Pill>Simple comme bonjour</Pill>
                <h2 className="text-balance mt-5 text-3xl font-bold leading-[1.12] tracking-tight text-anthracite sm:text-4xl md:text-[44px]">
                  Le client montre son QR. <span className="text-vert">Vous scannez.</span> C’est tout.
                </h2>
                <p className="mt-5 text-base leading-relaxed text-anthracite/65 sm:text-lg">
                  Pas de matériel coûteux, pas de formation. Un téléphone suffit pour le commerce
                  comme pour le client. Chaque passage est validé en deux secondes et le client
                  reçoit la confirmation sur WhatsApp.
                </p>
                <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                  {[
                    "Aucune application à installer",
                    "Un QR code qui change chaque minute",
                    "Plafond de tampons par jour",
                    "Annulation possible pendant 10 minutes",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[15px] font-medium text-anthracite/80">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-vert text-creme">
                        <IconCheck className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/c/salon-awa-coiffure"
                    className="group inline-flex min-h-[50px] items-center gap-2 rounded-full bg-vert px-6 py-3 text-sm font-bold text-creme shadow-lg shadow-vert/25 transition hover:-translate-y-0.5 hover:bg-vert-clair"
                  >
                    Essayer la carte client
                    <IconArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </Link>
                  <a
                    href="#etapes"
                    className="inline-flex min-h-[50px] items-center justify-center rounded-full border border-anthracite/15 bg-white/70 px-6 py-3 text-sm font-semibold text-anthracite transition hover:border-vert/40 hover:bg-white"
                  >
                    Voir en 3 étapes
                  </a>
                </div>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="relative">
                <CounterIllustration className="w-full drop-shadow-2xl" />
                <div className="animate-float absolute -bottom-5 -left-2 flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-xl ring-1 ring-black/5 sm:-left-6">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-vert/10 text-vert">
                    <IconCheck className="h-5 w-5" strokeWidth={2.6} />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-anthracite">Tampon validé</p>
                    <p className="text-[11px] text-anthracite/55">WhatsApp envoyé au client</p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ======================== FONCTIONNALITÉS ======================== */}
        <section id="fonctionnalites" className="relative bg-white/50 py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal>
              <SectionHeader
                pill="Fonctionnalités"
                title={
                  <>
                    Trois personnes, <span className="text-vert">une seule carte</span>
                  </>
                }
                text="Le client, l’employé et le patron utilisent le même outil, chacun à sa façon. Voici ce que chacun voit."
              />
            </Reveal>

            <div className="mt-14 grid gap-5 md:grid-cols-3">
              {ROLES.map((r, i) => (
                <Reveal key={r.kind} delay={i * 100} className="h-full">
                  <article className="group flex h-full flex-col rounded-3xl border border-anthracite/8 bg-creme/60 p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-vert/25 hover:bg-white hover:shadow-xl hover:shadow-vert/10">
                    <div className="h-[150px] overflow-hidden rounded-2xl">
                      <RoleIllustration kind={r.kind} />
                    </div>
                    <div className="mt-5 flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-vert text-creme">
                        <r.icon className="h-4 w-4" />
                      </span>
                      <span className="text-xs font-bold uppercase tracking-[0.14em] text-vert">{r.who}</span>
                    </div>
                    <h3 className="mt-3 text-lg font-bold text-anthracite">{r.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-anthracite/65">{r.text}</p>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal>
              <SectionHeader
                pill="Le détail"
                title={
                  <>
                    Tout ce qu’il faut pour <span className="text-vert">fidéliser</span>
                  </>
                }
                text="Les meilleures idées des plateformes du monde entier, réunies et adaptées à vos commerces."
              />
            </Reveal>

            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f, i) => (
                <Reveal key={f.title} delay={(i % 3) * 90} className="h-full">
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-anthracite/8 bg-white px-7 pb-7 pt-[112px] shadow-sm transition duration-300 hover:-translate-y-1 hover:border-vert/25 hover:shadow-xl hover:shadow-vert/10">
                    <FeatureArt index={i} />
                    <div className="relative flex items-center justify-between gap-3">
                      <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-vert/8 text-vert transition group-hover:bg-vert group-hover:text-creme">
                        <f.icon className="h-6 w-6" />
                      </span>
                      <span className="rounded-full bg-creme px-3 py-1 text-[11px] font-semibold text-anthracite/60 ring-1 ring-anthracite/8">
                        {f.tag}
                      </span>
                    </div>
                    <h3 className="relative mt-6 text-xl font-bold text-anthracite">{f.title}</h3>
                    <p className="relative mt-2.5 text-[15px] leading-relaxed text-anthracite/65">
                      {f.text}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ======================== TABLEAU DE BORD ======================== */}
        <section className="relative overflow-hidden py-20 sm:py-28">
          <div className="pointer-events-none absolute -right-40 top-10 h-[420px] w-[420px] rounded-full bg-vert/10 blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
            <Reveal className="order-2 lg:order-1">
              <DashboardIllustration />
            </Reveal>
            <Reveal delay={100} className="order-1 lg:order-2">
              <div>
                <Pill>Vos chiffres en clair</Pill>
                <h2 className="text-balance mt-5 text-3xl font-bold leading-[1.12] tracking-tight text-anthracite sm:text-4xl md:text-[44px]">
                  Savez-vous qui revient <span className="text-vert">vraiment</span> ?
                </h2>
                <p className="mt-5 text-base leading-relaxed text-anthracite/70 sm:text-lg">
                  Le tableau de bord montre l’essentiel sans jargon : passages du jour, clients
                  actifs, taux de retour, récompenses prêtes. Et il vous dit qui relancer, avec le
                  message déjà écrit.
                </p>
                <ul className="mt-7 space-y-4">
                  {[
                    { t: "Segments utiles", d: "VIP, nouveaux, clients à risque, anniversaires, proches d’une récompense." },
                    { t: "Relances automatiques", d: "Clients inactifs, anniversaires et récompenses prêtes : relances programmées chaque jour (plan Pro)." },
                    { t: "Plusieurs boutiques et employés", d: "Chaque employé a son PIN, chaque action est tracée." },
                  ].map((b) => (
                    <li key={b.t} className="flex gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-or text-anthracite">
                        <IconCheck className="h-3.5 w-3.5" strokeWidth={3} />
                      </span>
                      <div>
                        <p className="font-semibold text-anthracite">{b.t}</p>
                        <p className="text-sm leading-relaxed text-anthracite/70">{b.d}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/connexion"
                  className="group mt-8 inline-flex min-h-[50px] items-center gap-2 rounded-full bg-vert px-6 py-3 text-sm font-bold text-creme shadow-lg shadow-vert/25 transition hover:-translate-y-0.5 hover:bg-vert-clair"
                >
                  Ouvrir l’espace commerçant
                  <IconArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </Link>
                {process.env.NODE_ENV !== "production" && (
                  <p className="mt-3 text-xs text-anthracite/50">
                    Compte de démonstration : +221 77 123 45 67, code affiché à l’écran.
                  </p>
                )}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ======================== AVANT / APRÈS ======================== */}
        <section className="relative pb-4 pt-2 sm:pb-8">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-5 md:grid-cols-2">
              <Reveal className="h-full">
                <div className="flex h-full flex-col gap-4 rounded-3xl border border-anthracite/8 bg-creme/70 p-6 sm:flex-row sm:items-center">
                  <div className="h-[110px] w-full shrink-0 sm:w-[170px]">
                    <BeforeAfterIllustration after={false} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-anthracite/45">Avant</p>
                    <h3 className="mt-1 font-bold text-anthracite">La carte papier se perd</h3>
                    <p className="mt-1 text-sm leading-relaxed text-anthracite/60">
                      Tampons oubliés, clients qu’on ne rappelle jamais, aucune idée de qui revient vraiment.
                    </p>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={100} className="h-full">
                <div className="flex h-full flex-col gap-4 rounded-3xl border border-vert/20 bg-white p-6 shadow-lg shadow-vert/8 sm:flex-row sm:items-center">
                  <div className="h-[110px] w-full shrink-0 sm:w-[170px]">
                    <BeforeAfterIllustration after />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.14em] text-vert">Avec Fidéo Card</p>
                    <h3 className="mt-1 font-bold text-anthracite">Chaque client reste proche</h3>
                    <p className="mt-1 text-sm leading-relaxed text-anthracite/60">
                      La carte vit dans le téléphone, les relances partent seules et les chiffres sont clairs.
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ========================= INNOVATIONS ========================= */}
        <section id="innovations" className="relative overflow-hidden bg-nuit py-20 sm:py-28">
          <div className="bg-grid-light pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_10%,transparent_70%)]" />
          <div className="pointer-events-none absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-vert/40 blur-3xl" />
          <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-or/15 blur-3xl" />

          <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal>
              <SectionHeader
                light
                pill="Innovations"
                title={
                  <>
                    Ce que les autres <span className="text-or">n’ont pas</span>
                  </>
                }
                text="Une plateforme construite autour de la façon dont les Sénégalais communiquent et paient."
              />
            </Reveal>

            <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {INNOVATIONS.map((item, i) => (
                <Reveal
                  key={item.title}
                  delay={(i % 4) * 80}
                  className={`h-full ${i === 0 ? "sm:col-span-2" : ""}`}
                >
                  <article
                    className={`group relative flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-or/40 hover:bg-white/[0.07] ${
                      i === 0
                        ? "sm:bg-gradient-to-br sm:from-or/20 sm:to-white/[0.03]"
                        : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-or/15 text-or transition group-hover:bg-or group-hover:text-anthracite">
                        <item.icon className="h-6 w-6" />
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                          item.tone === "gold"
                            ? "bg-or text-anthracite"
                            : "bg-white/10 text-creme/70 ring-1 ring-white/15"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <h3
                      className={`mt-5 font-bold text-creme ${
                        i === 0 ? "text-2xl sm:max-w-xs" : "text-[17px]"
                      }`}
                    >
                      {item.title}
                    </h3>
                    <p
                      className={`mt-2 leading-relaxed text-creme/65 ${
                        i === 0 ? "text-base sm:max-w-sm" : "text-sm"
                      }`}
                    >
                      {item.text}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ========================== FONCTIONNEMENT ========================== */}
        <section id="etapes" className="relative py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal>
              <SectionHeader
                pill="Fonctionnement"
                title={
                  <>
                    Prêt en <span className="text-vert">trois étapes</span>
                  </>
                }
                text="Pas de formation, pas de technicien. Vous créez, vos clients scannent, vous validez."
              />
            </Reveal>

            <div className="relative mt-16 grid gap-6 md:grid-cols-3">
              {/* ligne de liaison */}
              <div
                className="pointer-events-none absolute left-[16%] right-[16%] top-9 hidden border-t-2 border-dashed border-vert/20 md:block"
                aria-hidden="true"
              />
              {STEPS.map((s, i) => (
                <Reveal key={s.n} delay={i * 110} className="relative h-full">
                  <div className="relative flex h-full flex-col rounded-3xl border border-anthracite/8 bg-white p-7 pt-10 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-vert/10">
                    <span className="absolute -top-7 left-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-vert text-2xl font-bold text-creme shadow-lg shadow-vert/30 ring-4 ring-creme">
                      {s.n}
                    </span>
                    <div className="mb-5 h-[120px] overflow-hidden rounded-2xl">
                      <StepIllustration step={i as 0 | 1 | 2} />
                    </div>
                    <h3 className="text-xl font-bold text-anthracite">{s.title}</h3>
                    <p className="mt-2 text-[15px] font-medium leading-relaxed text-anthracite/80">
                      {s.text}
                    </p>
                    <p className="mt-3 border-t border-dashed border-anthracite/10 pt-3 text-sm leading-relaxed text-anthracite/55">
                      {s.detail}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ========================== TÉMOIGNAGES ========================== */}
        <section className="relative bg-white/50 py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal>
              <SectionHeader
                pill="Exemples d’utilisation"
                title={
                  <>
                    Des commerces comme <span className="text-vert">le vôtre</span>
                  </>
                }
                text="Exemples fictifs : ces situations illustrent l’usage prévu de Fidéo Card. Ce ne sont pas de vrais clients ni des résultats mesurés."
              />
            </Reveal>
            <div className="mt-14 grid gap-5 md:grid-cols-3">
              {PROFILES.map((p, i) => (
                <Reveal key={p.name} delay={i * 100} className="h-full">
                  <figure className="flex h-full flex-col rounded-3xl border border-anthracite/8 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-vert/10">
                    <div className="flex items-center gap-1 text-or">
                      {[0, 1, 2, 3, 4].map((s) => (
                        <IconStar key={s} className="h-4 w-4" />
                      ))}
                    </div>
                    <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-anthracite/75">
                      « {p.quote} »
                    </blockquote>
                    <figcaption className="mt-6 flex items-center gap-3 border-t border-dashed border-anthracite/10 pt-5">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-vert text-sm font-bold text-creme">
                        {p.name
                          .split(" ")
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join("")}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-anthracite">{p.name}</p>
                        <p className="truncate text-xs text-anthracite/55">{p.metier}</p>
                      </div>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ============================== TARIFS ============================== */}
        <section id="tarifs" className="relative overflow-hidden py-20 sm:py-28">
          <div className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-or/10 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal>
              <SectionHeader
                pill="Tarifs"
                title={
                  <>
                    Des prix simples, en <span className="text-vert">FCFA</span>
                  </>
                }
                text="Tarifs indicatifs par mois. Paiement par Wave ou Orange Money, sans engagement."
              />
            </Reveal>

            <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-3">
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
                      <span className="absolute -top-0 right-8 -translate-y-1/2 rounded-full bg-or px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-anthracite shadow-lg">
                        Le plus choisi
                      </span>
                    </>
                  )}
                  <h3
                    className={`text-lg font-bold ${
                      plan.featured ? "text-or" : "text-anthracite"
                    }`}
                  >
                    {plan.name}
                  </h3>
                  <p
                    className={`mt-1 text-sm ${
                      plan.featured ? "text-creme/70" : "text-anthracite/60"
                    }`}
                  >
                    {plan.tagline}
                  </p>
                  <div className="mt-6 flex items-end gap-2">
                    <span className="text-5xl font-bold tracking-tight">{plan.price}</span>
                    <span
                      className={`pb-1.5 text-sm font-medium ${
                        plan.featured ? "text-creme/70" : "text-anthracite/55"
                      }`}
                    >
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
                        <span className={plan.featured ? "text-creme/90" : "text-anthracite/80"}>
                          {feat}
                        </span>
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

            <p className="mt-10 text-center text-sm text-anthracite/70">
              Plusieurs boutiques ou plusieurs enseignes ?{" "}
              <Link
                href="/inscription"
                className="font-semibold text-vert underline decoration-or decoration-2 underline-offset-4"
              >
                Parlons de l’offre Réseau
              </Link>
              . Un essai gratuit pour les 10 premiers commerces pilotes.
            </p>
          </div>
        </section>

        {/* ========================== PRÉ-INSCRIPTION ========================== */}
        <section id="preinscription" className="relative py-8 sm:py-14">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Reveal>
            <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-vert to-vert-fonce p-7 shadow-2xl shadow-vert/30 sm:p-12 lg:p-16">
              <div className="bg-grid-light pointer-events-none absolute inset-0 opacity-60" />
              <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-or/25 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-vert-clair/60 blur-3xl" />

              <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
                <div>
                  <Pill light>Offre de lancement</Pill>
                  <h2 className="text-balance mt-5 text-3xl font-bold leading-[1.1] tracking-tight text-creme sm:text-4xl lg:text-5xl">
                    Prêt à fidéliser <span className="text-or">vos clients</span> ?
                  </h2>
                  <p className="mt-5 max-w-md text-lg leading-relaxed text-creme/75">
                    Créez votre carte gratuitement, sans engagement. Nous vous accompagnons pour
                    la mise en place, de l’impression du QR code au premier tampon.
                  </p>
                  <ul className="mt-7 space-y-3">
                    {[
                      "Carte prête en 5 minutes",
                      "Kit QR à imprimer offert",
                      "10 commerces pilotes accompagnés gratuitement",
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-3 text-[15px] text-creme/90">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-or/20 text-or">
                          <IconCheck className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <PreInscriptionForm />
              </div>
            </div>
            </Reveal>
          </div>
        </section>

        {/* ================================ FAQ ================================ */}
        <section id="faq" className="relative py-20 sm:py-28">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <Reveal>
              <SectionHeader
                pill="FAQ"
                title={
                  <>
                    Questions <span className="text-vert">fréquentes</span>
                  </>
                }
              />
            </Reveal>

            <div className="mt-12 space-y-3">
              {FAQ.map((item, i) => (
                <Reveal key={item.q} delay={i * 60}>
                <details
                  className="faq group rounded-2xl border border-anthracite/8 bg-white px-6 shadow-sm transition open:border-vert/25 open:shadow-lg open:shadow-vert/5"
                >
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
                  <div className="answer pb-5 pr-10 text-[15px] leading-relaxed text-anthracite/70">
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
              <p className="mt-4 text-sm leading-relaxed text-anthracite/60">
                La carte de fidélité digitale pensée pour les commerces du Sénégal. Vos clients
                reviennent.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-vert/8 px-3 py-1 text-xs font-semibold text-vert ring-1 ring-vert/15">
                  <span className="h-1.5 w-1.5 rounded-full bg-or" /> WhatsApp d’abord
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-vert/8 px-3 py-1 text-xs font-semibold text-vert ring-1 ring-vert/15">
                  <span className="h-1.5 w-1.5 rounded-full bg-or" /> Wave · Orange Money
                </span>
              </div>
            </div>
            <div className="grid w-full grid-cols-2 gap-8 md:w-auto md:grid-cols-3">
              <nav aria-label="Produit" className="flex flex-col items-start gap-1 text-sm text-anthracite/70">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-anthracite/60">Produit</p>
                <a href="#fonctionnalites" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Fonctionnalités</a>
                <a href="#innovations" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Innovations</a>
                <a href="#video" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Vidéo de démo</a>
                <a href="#etapes" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Fonctionnement</a>
                <a href="#tarifs" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Tarifs</a>
              </nav>
              <nav aria-label="Accès" className="flex flex-col items-start gap-1 text-sm text-anthracite/70">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-anthracite/60">Accès</p>
                <Link href="/bons-plans" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Bons plans</Link>
                <Link href="/mes-cartes" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Mes cartes</Link>
                <Link href="/connexion" className="inline-flex min-h-[40px] items-center transition hover:text-vert">Connexion</Link>
                <Link href="/inscription" className="inline-flex min-h-[40px] items-center font-semibold text-vert transition hover:text-vert-clair">
                  Créer ma carte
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
