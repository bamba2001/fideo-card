export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { SignupForm } from "@/components/auth/SignupForm";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata = { title: "Créer ma carte – Fidéo Card" };

export default async function InscriptionPage() {
  const s = await getSession();
  if (s?.role === "merchant") redirect("/app");

  return (
    <AuthShell
      variant="signup"
      title="Créez votre carte de fidélité"
      subtitle="Votre espace commerçant, votre carte et votre QR code sont prêts tout de suite."
      footer={
        <p className="mt-6 text-center text-xs text-anthracite/50">
          <Link href="/" className="underline underline-offset-2 hover:text-vert">
            ← Retour au site
          </Link>
        </p>
      }
    >
      <SignupForm />
    </AuthShell>
  );
}
