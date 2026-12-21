import Link from "next/link";
import { Logo } from "@/components/Logo";
import { AuthIllustration } from "@/components/Illustrations";
import { IconCheck } from "@/components/icons";

const VARIANTS = {
  login: {
    art: "login" as const,
    pill: "Espace commerçant",
    heading: "Vos clients reviennent.",
    text: "Connectez-vous en 10 secondes avec votre numéro WhatsApp. Pas de mot de passe à retenir.",
    points: [
      "Code à 6 chiffres envoyé sur WhatsApp",
      "Un espace pour chaque commerce",
      "Compte de démonstration fourni",
    ],
  },
  signup: {
    art: "signup" as const,
    pill: "Gratuit · sans engagement",
    heading: "Votre carte en 5 minutes.",
    text: "Un modèle prêt pour votre métier, votre QR code et votre espace commerçant sont créés tout de suite.",
    points: [
      "Modèle adapté à votre métier",
      "QR code et kit à imprimer offerts",
      "Vous personnalisez tout après",
    ],
  },
  admin: {
    art: "admin" as const,
    pill: "Espace équipe",
    heading: "Back-office Fidéo Card.",
    text: "Accès réservé à l’équipe Fidéo Card : commerces, pré-inscriptions et messages.",
    points: [],
  },
};

type Variant = keyof typeof VARIANTS;

export function AuthShell({
  variant,
  title,
  subtitle,
  children,
  footer,
}: {
  variant: Variant;
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const v = VARIANTS[variant];
  const points = process.env.NODE_ENV === "production" ? v.points.filter((p) => !p.toLowerCase().includes("démonstration")) : v.points;

  if (variant === "admin") {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-nuit px-4 py-10">
        <div className="bg-grid-light pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_15%,transparent_75%)]" />
        <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-vert/50 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-or/15 blur-3xl" />
        <div className="relative w-full max-w-xl animate-fade-up">
          <div className="mb-6 flex flex-col items-center gap-2">
            <Link href="/" aria-label="Fidéo Card, accueil" className="rounded-2xl bg-creme/95 px-4 py-2.5 shadow-lg">
              <Logo />
            </Link>
            <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-or ring-1 ring-white/15">
              {v.pill}
            </span>
          </div>
          <div className="mb-6 hidden items-center gap-6 rounded-3xl border border-white/10 bg-white/[0.04] p-5 sm:flex">
            <div className="h-28 w-48 shrink-0">
              <AuthIllustration variant="admin" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-creme">Back-office Fidéo Card</h1>
              <p className="mt-1.5 text-sm leading-relaxed text-creme/65">{v.text}</p>
            </div>
          </div>
          <div className="mb-5 text-center sm:hidden">
            <h1 className="text-2xl font-bold tracking-tight text-creme">{title}</h1>
            <p className="mt-1 text-sm text-creme/65">{subtitle}</p>
          </div>
          <div className="mx-auto max-w-md">{children}</div>
          {footer ?? (
            <p className="mt-6 text-center text-xs text-creme/50">
              <Link href="/" className="underline underline-offset-2 hover:text-or">
                ← Retour au site
              </Link>
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-grid relative min-h-screen overflow-hidden bg-creme">
      <div className="pointer-events-none absolute -left-28 top-10 h-72 w-72 rounded-full bg-vert/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-or/20 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-6 lg:justify-center lg:py-10">
        <div className="mb-6 flex items-center justify-between gap-3 lg:hidden">
          <Link href="/" aria-label="Fidéo Card, accueil">
            <Logo />
          </Link>
          <Link
            href={variant === "login" ? "/inscription" : "/connexion"}
            className="text-sm font-semibold text-vert underline underline-offset-2"
          >
            {variant === "login" ? "Créer ma carte" : "J’ai déjà un compte"}
          </Link>
        </div>

        <div className="grid flex-1 items-center gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
          {/* Panneau illustré (grand écran) */}
          <aside className="relative hidden h-full min-h-[560px] flex-col justify-between overflow-hidden rounded-[32px] bg-gradient-to-br from-vert to-vert-fonce p-10 text-creme shadow-2xl shadow-vert/25 lg:flex">
            <div className="bg-grid-light pointer-events-none absolute inset-0 opacity-60" />
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-or/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-vert-clair/60 blur-3xl" />

            <div className="relative flex items-center justify-between">
              <Link href="/" aria-label="Fidéo Card, accueil">
                <Logo variant="light" />
              </Link>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-or ring-1 ring-white/15">
                <span className="h-1.5 w-1.5 rounded-full bg-or" />
                {v.pill}
              </span>
            </div>

            <div className="relative mt-8">
              <AuthIllustration variant={v.art} />
            </div>

            <div className="relative mt-8">
              <h2 className="text-balance text-3xl font-bold leading-[1.12] tracking-tight">{v.heading}</h2>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-creme/75">{v.text}</p>
              <ul className="mt-5 space-y-2.5">
                {points.map((p) => (
                  <li key={p} className="flex items-center gap-2.5 text-sm text-creme/90">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-or text-anthracite">
                      <IconCheck className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Formulaire */}
          <div className="mx-auto w-full max-w-md animate-fade-up">
            <div className="hidden sm:block lg:hidden">
              <Link href="/" aria-label="Fidéo Card, accueil">
                <Logo />
              </Link>
            </div>
            <h1 className="mt-4 text-center text-2xl font-bold tracking-tight text-anthracite sm:text-3xl lg:mt-0">
              {title}
            </h1>
            <p className="mb-6 mt-1 text-center text-sm text-anthracite/60">{subtitle}</p>
            {children}
            {footer}
          </div>
        </div>
      </div>
    </div>
  );
}
