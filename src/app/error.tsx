"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="bg-grid relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-creme px-4 py-16 text-center">
      <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-vert/10 blur-3xl" />
      <div className="animate-fade-up relative">
        <Logo />
        <h1 className="mt-8 text-2xl font-bold text-anthracite sm:text-3xl">Un souci est survenu</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-anthracite/65">
          La page n’a pas pu se charger. Vérifiez votre connexion, puis réessayez.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-vert px-6 py-3 text-sm font-bold text-creme shadow-lg shadow-vert/25 transition hover:bg-vert-clair"
          >
            Réessayer
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-anthracite/15 bg-white px-6 py-3 text-sm font-semibold text-anthracite transition hover:border-vert/40 hover:text-vert"
          >
            Retour à l’accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
