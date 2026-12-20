"use client";

import { useRouter } from "next/navigation";

export function LogoutButton({ label = "Déconnexion" }: { label?: string }) {
  const router = useRouter();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }
  return (
    <button
      type="button"
      onClick={logout}
      className="rounded-full border border-anthracite/15 px-3.5 py-2 text-xs font-semibold text-anthracite/70 transition hover:border-vert hover:text-vert"
    >
      {label}
    </button>
  );
}
