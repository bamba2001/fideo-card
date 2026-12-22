"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { IconArrowRight, IconClose, IconMenu, IconPlay } from "@/components/icons";

function openVideo() {
  window.dispatchEvent(new CustomEvent("fideo:open-video"));
}

const NAV = [
  { href: "#fonctionnalites", label: "Fonctionnalités" },
  { href: "#innovations", label: "Innovations" },
  { href: "#etapes", label: "Fonctionnement" },
  { href: "#tarifs", label: "Tarifs" },
  { href: "#faq", label: "FAQ" },
];

export function LandingHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const sections = NAV.map((n) => document.getElementById(n.href.slice(1))).filter(
      (el): el is HTMLElement => el !== null,
    );
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.2, 0.5, 0.8] },
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? "border-anthracite/8 bg-creme/90 shadow-[0_8px_30px_-18px_rgba(15,91,58,0.45)] backdrop-blur-xl"
          : "border-transparent bg-creme/70 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-5 sm:px-8">
        <a href="#top" aria-label="Fidéo Card, retour en haut" className="shrink-0">
          <Logo />
        </a>

        <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => {
            const isActive = active === item.href.slice(1);
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? "location" : undefined}
                className={`relative rounded-full px-3.5 py-2 text-sm font-medium transition ${
                  isActive ? "text-vert" : "text-anthracite/70 hover:bg-vert/5 hover:text-vert"
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-3.5 -bottom-0.5 h-0.5 origin-center rounded-full bg-or transition-transform duration-300 ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                  aria-hidden="true"
                />
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={openVideo}
            className="hidden min-h-[44px] items-center gap-2 rounded-full border border-anthracite/15 bg-white/70 px-4 text-sm font-semibold text-anthracite transition hover:border-vert/40 hover:text-vert xl:inline-flex"
          >
            <IconPlay className="h-3.5 w-3.5 text-vert" />
            Voir la démo en vidéo
          </button>
          <Link
            href="/connexion"
            className="hidden text-sm font-semibold text-anthracite/75 transition hover:text-vert sm:inline"
          >
            Connexion
          </Link>
          <Link
            href="/inscription"
            className="hidden min-h-[44px] items-center gap-2 rounded-full bg-vert px-5 py-2.5 text-sm font-semibold text-creme shadow-lg shadow-vert/25 transition hover:-translate-y-0.5 hover:bg-vert-clair sm:inline-flex"
          >
            Créer ma carte
            <IconArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-anthracite/10 bg-white/70 text-anthracite transition hover:border-vert/30 hover:text-vert lg:hidden"
          >
            {open ? <IconClose className="h-5 w-5" /> : <IconMenu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* barre de progression de lecture */}
      <span
        className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-vert via-or to-vert transition-[width] duration-150 ease-out"
        style={{ width: `${progress}%` }}
        aria-hidden="true"
      />

      {/* menu mobile */}
      {open && (
        <div
          id="menu-mobile"
          className="animate-drawer border-t border-anthracite/8 bg-creme/97 shadow-2xl shadow-anthracite/10 backdrop-blur-xl lg:hidden"
        >
          <nav aria-label="Navigation mobile" className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-4 sm:px-8">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex min-h-[48px] items-center justify-between rounded-xl px-3 text-base font-semibold text-anthracite transition hover:bg-vert/8 hover:text-vert"
              >
                {item.label}
                <IconArrowRight className="h-4 w-4 text-anthracite/30" />
              </a>
            ))}
            <div className="mt-3 grid gap-2 border-t border-anthracite/8 pt-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openVideo();
                }}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-anthracite/15 bg-white px-5 text-sm font-semibold text-anthracite sm:col-span-2"
              >
                <IconPlay className="h-4 w-4 text-vert" />
                Voir la démo en vidéo
              </button>
              <Link
                href="/connexion"
                onClick={() => setOpen(false)}
                className="flex min-h-[48px] items-center justify-center rounded-full border border-anthracite/15 bg-white px-5 text-sm font-semibold text-anthracite"
              >
                Connexion
              </Link>
              <Link
                href="/inscription"
                onClick={() => setOpen(false)}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-vert px-5 text-sm font-bold text-creme shadow-lg shadow-vert/25"
              >
                Créer ma carte
                <IconArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
