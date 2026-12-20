"use client";

import { useState } from "react";
import { CopyButton } from "./CopyButton";

const FORMATS = [
  { id: "affiche", label: "Affiche A4" },
  { id: "chevalet", label: "Chevalet de comptoir" },
  { id: "autocollant", label: "Autocollant" },
  { id: "story", label: "Story Instagram" },
] as const;

type Format = (typeof FORMATS)[number]["id"];

type Props = {
  url: string;
  qrSvg: string;
  merchantNom: string;
  rewardLabel: string;
  description: string;
  whatsappText: string;
};

export function KitView({ url, qrSvg, merchantNom, rewardLabel, description, whatsappText }: Props) {
  const [format, setFormat] = useState<Format>("affiche");

  const qr = (className: string) => (
    <div className={className} dangerouslySetInnerHTML={{ __html: qrSvg }} />
  );

  return (
    <div className="grid gap-5 lg:grid-cols-5">
      <div className="flex flex-col gap-4 lg:col-span-2">
        <section className="no-print rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <h2 className="font-bold text-anthracite">Votre lien d&apos;inscription</h2>
          <p className="mt-1 text-xs text-anthracite/55">
            Ce lien et ce QR code sont permanents : si vous changez votre carte, ils restent valables.
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-creme px-3 py-2.5">
            <code className="min-w-0 flex-1 truncate text-sm text-anthracite">{url}</code>
            <CopyButton text={url} />
          </div>
          <div className="mt-3 grid gap-2">
            <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-vert/30 px-4 py-2 text-sm font-semibold text-vert hover:bg-vert hover:text-creme">
              Ouvrir la page d&apos;inscription
            </a>
          </div>
        </section>

        <section className="no-print rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <h2 className="font-bold text-anthracite">Choisir un support</h2>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {FORMATS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormat(f.id)}
                className={`rounded-xl border-2 px-3 py-2.5 text-sm font-semibold transition ${format === f.id ? "border-vert bg-vert/5 text-vert" : "border-anthracite/10 text-anthracite/65 hover:border-vert/40"}`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => window.print()} className="mt-4 min-h-[48px] w-full rounded-full bg-or px-5 py-3 text-sm font-bold text-anthracite shadow-lg shadow-or/30 transition hover:bg-or-clair">
            🖨️ Imprimer / Télécharger en PDF
          </button>
          <p className="mt-2 text-center text-xs text-anthracite/50">Dans la fenêtre d&apos;impression, choisissez « Enregistrer au format PDF ».</p>
        </section>

        <section className="no-print rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
          <h2 className="font-bold text-anthracite">Message WhatsApp prêt à envoyer</h2>
          <p className="mt-2 whitespace-pre-wrap rounded-xl bg-creme p-3 text-sm text-anthracite/80">{whatsappText}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <CopyButton text={whatsappText} label="Copier le message" />
            <a href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`} target="_blank" rel="noopener noreferrer" className="rounded-full bg-vert px-3 py-1.5 text-xs font-bold text-creme">
              Partager sur WhatsApp
            </a>
          </div>
        </section>
      </div>

      <div className="lg:col-span-3">
        <p className="no-print mb-2 text-xs font-semibold uppercase tracking-wide text-anthracite/50">Aperçu du support</p>
        <div className="flex min-h-[420px] items-center justify-center rounded-3xl bg-anthracite/5 p-4 sm:p-8">
          {format === "affiche" && (
            <div className="flex aspect-[210/297] w-full max-w-[380px] flex-col items-center rounded-xl bg-white p-7 text-center shadow-2xl">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-11 items-center justify-center rounded-lg bg-vert text-base font-bold text-creme">F</span>
                <span className="text-lg font-bold text-anthracite">Fidéo <span className="font-normal text-vert">Card</span></span>
              </div>
              <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-vert">{merchantNom}</p>
              <h3 className="mt-1 text-2xl font-bold leading-tight text-anthracite">Votre carte de fidélité</h3>
              <p className="mt-2 text-sm text-anthracite/65">{rewardLabel}</p>
              {qr("mt-5 w-44 [&_svg]:h-auto [&_svg]:w-full")}
              <p className="mt-4 text-sm font-bold text-anthracite">Scannez pour recevoir votre carte</p>
              <p className="mt-1 text-xs text-anthracite/55">Sans application · 10 secondes · WhatsApp</p>
              <p className="mt-auto pt-4 text-[10px] text-anthracite/45">{url.replace(/^https?:\/\//, "")}</p>
            </div>
          )}

          {format === "chevalet" && (
            <div className="flex w-full max-w-[480px] items-center gap-5 rounded-2xl bg-white p-5 shadow-2xl">
              <div className="flex-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-vert">{merchantNom}</p>
                <h3 className="mt-1 text-xl font-bold leading-tight text-anthracite">Votre carte de fidélité</h3>
                <p className="mt-1.5 text-xs text-anthracite/65">{rewardLabel}</p>
                <p className="mt-3 inline-block rounded-full bg-or px-3 py-1 text-[11px] font-bold text-anthracite">Scannez ici 👉</p>
              </div>
              {qr("w-36 shrink-0 [&_svg]:h-auto [&_svg]:w-full")}
            </div>
          )}

          {format === "autocollant" && (
            <div className="flex h-60 w-60 flex-col items-center justify-center rounded-full bg-white p-7 text-center shadow-2xl ring-8 ring-vert/10">
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-vert">{merchantNom}</p>
              {qr("my-1.5 w-28 [&_svg]:h-auto [&_svg]:w-full")}
              <p className="text-[11px] font-bold leading-tight text-anthracite">Scannez pour votre carte de fidélité</p>
            </div>
          )}

          {format === "story" && (
            <div className="flex aspect-[9/16] w-full max-w-[250px] flex-col items-center justify-between rounded-3xl bg-gradient-to-b from-vert to-vert-fonce p-6 text-center text-creme shadow-2xl">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-or">{merchantNom}</p>
                <h3 className="mt-2 text-2xl font-bold leading-tight">Votre carte de fidélité vous attend</h3>
                <p className="mt-2 text-sm text-creme/80">{rewardLabel}</p>
              </div>
              <div className="rounded-2xl bg-creme p-3">{qr("w-36 [&_svg]:h-auto [&_svg]:w-full")}</div>
              <div>
                <p className="text-sm font-bold text-or">Scannez pour recevoir votre carte</p>
                <p className="mt-1 text-[11px] text-creme/70">{description || "Sans application · 10 secondes"}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
