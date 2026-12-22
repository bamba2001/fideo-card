export const instant = false;

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "@/components/auth/LoginForm";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata = {
  title: "Connexion admin – Fidéo Card",
  robots: { index: false, follow: false, nocache: true },
};

export default async function AdminConnexionPage() {
  const s = await getSession();
  if (s?.role === "admin") redirect("/admin");

  return (
    <AuthShell
      variant="admin"
      title="Back-office Fidéo Card"
      subtitle="Accès réservé à l’équipe Fidéo Card."
    >
      <LoginForm initialMode="admin" locked />
    </AuthShell>
  );
}
