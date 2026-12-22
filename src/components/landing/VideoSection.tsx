"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { IconArrowRight, IconClose, IconPlay } from "@/components/icons";

export const OPEN_VIDEO_EVENT = "fideo:open-video";

function Poster({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-vert to-vert-fonce text-center text-creme ${
        compact ? "aspect-video" : "aspect-video"
      }`}
    >
      <div className="bg-grid-light pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-or/25 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-20 -left-12 h-56 w-56 rounded-full bg-vert-clair/60 blur-3xl" aria-hidden="true" />
      <span
        className={`relative flex items-center justify-center rounded-full bg-or text-anthracite shadow-lg shadow-or/30 ${
          compact ? "h-12 w-12" : "h-16 w-16"
        }`}
      >
        <IconPlay className={`ml-1 ${compact ? "h-5 w-5" : "h-6 w-6"}`} />
      </span>
      <p className={`relative mt-3 px-4 font-bold ${compact ? "text-base" : "text-lg sm:text-xl"}`}>
        Fidéo Card en 90 secondes
      </p>
      <p className="relative mt-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-or ring-1 ring-white/15">
        Vidéo bientôt disponible
      </p>
      {!compact && (
        <p className="relative mt-3 max-w-xs px-4 text-xs text-creme/75">
          En attendant la vidéo, essayez la carte de démonstration.
        </p>
      )}
    </div>
  );
}

/**
 * Section « Fidéo Card en 90 secondes » + fenêtre vidéo.
 * La vidéo n'est pas encore fournie : le poster et la mention « Vidéo bientôt disponible »
 * s'affichent, avec un accès à la carte de démo. Aucun lecteur vide.
 */
export function VideoSection() {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_VIDEO_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_VIDEO_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <section id="video" className="relative scroll-mt-24 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid items-center gap-8 rounded-[32px] border border-anthracite/8 bg-white/70 p-6 shadow-sm sm:p-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:p-10">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-vert/8 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-vert ring-1 ring-vert/15">
                <span className="h-1.5 w-1.5 rounded-full bg-or" aria-hidden="true" />
                Démonstration
              </p>
              <h2 className="text-balance mt-5 text-3xl font-bold leading-[1.12] tracking-tight text-anthracite sm:text-4xl">
                Fidéo Card en <span className="text-vert">90 secondes</span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-anthracite/70">
                Le problème des cartes papier, la solution avec le QR et WhatsApp, et ce que vous
                voyez dans votre tableau de bord. La vidéo est en préparation ; en attendant, testez
                la carte de démonstration.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/inscription"
                  className="group inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-vert px-6 py-3 text-sm font-bold text-creme shadow-lg shadow-vert/25 transition hover:-translate-y-0.5 hover:bg-vert-clair"
                >
                  Créer ma carte gratuitement
                  <IconArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </Link>
                <button
                  type="button"
                  onClick={() => setOpen(true)}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-anthracite/15 bg-white px-6 py-3 text-sm font-semibold text-anthracite transition hover:border-vert/40 hover:text-vert"
                >
                  <IconPlay className="h-4 w-4" />
                  Voir la vidéo
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Ouvrir la vidéo de présentation (bientôt disponible)"
              className="block w-full rounded-3xl text-left transition hover:-translate-y-0.5"
            >
              <Poster />
            </button>
          </div>
        </div>
      </section>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Vidéo de présentation Fidéo Card"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-anthracite/70 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="animate-modal relative w-full max-w-2xl rounded-3xl bg-white p-4 shadow-2xl sm:p-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <Logo />
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fermer la vidéo"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-anthracite/10 text-anthracite transition hover:border-vert/40 hover:text-vert"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>
            <Poster compact />
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-relaxed text-anthracite/65">
                La vidéo sous-titrée (français et wolof) sera ajoutée ici dès sa livraison.
              </p>
              <Link
                href="/c/salon-awa-coiffure"
                onClick={() => setOpen(false)}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-vert px-5 py-2.5 text-sm font-bold text-creme"
              >
                Essayer la démo
                <IconArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
