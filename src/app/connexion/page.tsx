export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "@/components/auth/LoginForm";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata = { title: "Connexion – Fidéo Card" };

export default async function ConnexionPage() {
  const s = await getSession();
  if (s?.role === "merchant") redirect("/app");
  if (s?.role === "admin") redirect("/admin");

  return (
    <AuthShell
      variant="login"
      title="Bon retour !"
      subtitle="Connectez-vous pour gérer votre carte de fidélité."
      footer={
        <p className="mt-6 text-center text-xs text-anthracite/50">
          <Link href="/" className="underline underline-offset-2 hover:text-vert">
            ← Retour au site
          </Link>
        </p>
      }
    >
      <LoginForm />
    </AuthShell>
  );
}
