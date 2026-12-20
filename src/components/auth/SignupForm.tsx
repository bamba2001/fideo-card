"use client";

import { useState } from "react";
import { METIERS } from "@/lib/templates";

const inputClass =
  "w-full rounded-xl border border-anthracite/15 bg-creme px-4 py-3 text-sm text-anthracite placeholder:text-anthracite/40 outline-none transition focus:border-vert focus:ring-4 focus:ring-vert/15";

export function SignupForm() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const data = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!json.ok) { setError(json.error ?? "Une erreur est survenue."); setLoading(false); return; }
      window.location.href = json.redirect ?? "/app";
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-xl shadow-vert-fonce/10 ring-1 ring-black/5 sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
          Votre nom
          <input name="nom" required minLength={2} maxLength={80} placeholder="Ex. Awa Ndiaye" autoComplete="name" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
          Numéro WhatsApp
          <input name="telephone" type="tel" required inputMode="tel" placeholder="+221 77 000 00 00" autoComplete="tel" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite sm:col-span-2">
          Nom du commerce
          <input name="commerce" required minLength={2} maxLength={80} placeholder="Ex. Salon Awa Coiffure" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite sm:col-span-2">
          Métier
          <select name="metier" required defaultValue="" className={inputClass}>
            <option value="" disabled>Choisir…</option>
            {METIERS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <span className="text-xs font-normal text-anthracite/55">Une carte modèle adaptée à votre métier est créée automatiquement.</span>
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
          Ville
          <input name="ville" required maxLength={80} placeholder="Ex. Dakar" defaultValue="Dakar" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
          Quartier
          <input name="quartier" maxLength={80} placeholder="Ex. Médina" className={inputClass} />
        </label>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
      <button type="submit" disabled={loading} className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-or px-6 py-3 text-[15px] font-bold text-anthracite shadow-lg shadow-or/30 transition hover:-translate-y-0.5 hover:bg-or-clair disabled:translate-y-0 disabled:opacity-60">
        {loading ? (<><span className="spinner mr-2 h-4 w-4" aria-hidden="true" />Création de votre espace…</>) : "Créer mon espace gratuit"}
      </button>
      <p className="text-center text-xs text-anthracite/55">
        Gratuit, sans engagement. Votre carte et votre QR code sont prêts en 2 minutes.
      </p>
    </form>
  );
}
