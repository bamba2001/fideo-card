"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { IconArrowRight, IconCheck } from "./icons";
import { CONSENT_TEXT, METIERS } from "@/lib/preinscription";

type Status = "idle" | "sending" | "ok" | "error";

export function PreInscriptionForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const startedAt = useRef<number>(0);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/preinscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, t: startedAt.current }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatus("error");
        setMessage(json.error ?? "Une erreur est survenue. Réessayez dans un instant.");
        return;
      }
      setStatus("ok");
      form.reset();
      startedAt.current = Date.now();
    } catch {
      setStatus("error");
      setMessage("Connexion impossible. Vérifiez votre réseau et réessayez.");
    }
  }

  if (status === "ok") {
    return (
      <div className="flex h-full flex-col items-center justify-center rounded-3xl bg-vert p-8 text-center text-creme shadow-xl">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-or text-anthracite">
          <IconCheck className="h-7 w-7" />
        </span>
        <h3 className="mt-4 text-xl font-bold">Merci, c’est noté !</h3>
        <p className="mt-2 max-w-xs text-sm text-creme/85">
          Notre équipe vous contacte sur WhatsApp, généralement sous 24 h ouvrées, pour créer votre
          carte avec vous. En attendant, préparez votre logo et votre récompense préférée.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-5 text-sm font-semibold text-or underline underline-offset-4 hover:text-or-clair"
        >
          Inscrire un autre commerce
        </button>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-anthracite/15 bg-creme px-4 py-3 text-sm text-anthracite placeholder:text-anthracite/50 outline-none transition focus:border-vert focus:ring-4 focus:ring-vert/15";

  return (
    <form
      onSubmit={handleSubmit}
      className="flex h-full flex-col gap-4 rounded-3xl bg-white p-6 shadow-xl shadow-vert-fonce/10 ring-1 ring-black/5 sm:p-8"
    >
      {/* Piège anti-robot : invisible pour les visiteurs */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Site web
          <input name="site" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite sm:col-span-2">
          Nom du commerce
          <input
            name="commerce"
            required
            minLength={2}
            maxLength={80}
            placeholder="Ex. Salon Awa Coiffure"
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
          Métier
          <select name="metier" required defaultValue="" className={inputClass}>
            <option value="" disabled>
              Choisir…
            </option>
            {METIERS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
          Téléphone WhatsApp
          <input
            name="telephone"
            type="tel"
            required
            inputMode="tel"
            pattern="[0-9+ ]{9,20}"
            placeholder="+221 77 000 00 00"
            autoComplete="tel"
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite sm:col-span-2">
          Ville / quartier
          <input
            name="ville"
            required
            minLength={2}
            maxLength={80}
            placeholder="Ex. Dakar, Médina"
            className={inputClass}
          />
        </label>
      </div>

      <label className="flex items-start gap-3 rounded-xl bg-creme p-3 text-xs leading-relaxed text-anthracite/75">
        <input
          type="checkbox"
          name="consentement"
          required
          className="mt-0.5 h-5 w-5 shrink-0 accent-[#0f5b3a]"
        />
        <span>
          {CONSENT_TEXT}{" "}
          <Link href="/confidentialite" className="font-semibold text-vert underline underline-offset-2">
            Politique de confidentialité
          </Link>
        </span>
      </label>

      {status === "error" && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="group inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-or px-6 py-3 text-[15px] font-bold text-anthracite shadow-lg shadow-or/30 transition hover:-translate-y-0.5 hover:bg-or-clair disabled:cursor-wait disabled:opacity-70"
      >
        {status === "sending" ? "Envoi en cours…" : "Créer ma carte gratuitement"}
        {status !== "sending" && (
          <IconArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
        )}
      </button>
      <p className="text-center text-xs text-anthracite/65">
        Sans engagement. Nous vous rappelons sur WhatsApp, généralement sous 24 h ouvrées.
      </p>
    </form>
  );
}
