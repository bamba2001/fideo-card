"use client";

import { useState } from "react";

type Props = {
  slug: string;
  merchantNom: string;
  parrain?: string;
};

const inputClass =
  "w-full rounded-xl border border-anthracite/15 bg-white px-4 py-3.5 text-base text-anthracite placeholder:text-anthracite/40 outline-none transition focus:border-vert focus:ring-4 focus:ring-vert/15";

export function JoinForm({ slug, merchantNom, parrain }: Props) {
  const [step, setStep] = useState<"form" | "code">("form");
  const [prenom, setPrenom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [consent, setConsent] = useState(true);
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [existing, setExisting] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/c/${slug}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "request", prenom, telephone, consentement: consent }),
      });
      const json = await res.json();
      if (!json.ok) { setError(json.error ?? "Une erreur est survenue."); return; }
      setDevCode(typeof json.devCode === "string" ? json.devCode : null);
      setExisting(Boolean(json.existing));
      setStep("code");
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau.");
    } finally {
      setLoading(false);
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/c/${slug}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ step: "verify", telephone, code, prenom, consentement: consent, code_parrain: parrain ?? "" }),
      });
      const json = await res.json();
      if (!json.ok) { setError(json.error ?? "Code incorrect."); return; }
      window.location.href = json.redirect ?? "/mes-cartes";
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau.");
    } finally {
      setLoading(false);
    }
  }

  if (step === "code") {
    return (
      <form onSubmit={verify} className="flex flex-col gap-4">
        {devCode && (
          <p className="rounded-xl bg-or/15 px-4 py-3 text-sm text-anthracite">
            <strong>Mode démo :</strong> aucun WhatsApp réel n&apos;est configuré. Votre code est <strong className="tracking-widest">{devCode}</strong>.
          </p>
        )}
        {existing && <p className="text-xs text-anthracite/60">Vous avez déjà une carte chez {merchantNom} : entrez le code pour la retrouver.</p>}
        <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
          Code reçu sur WhatsApp
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            maxLength={6}
            placeholder="6 chiffres"
            className={`${inputClass} text-center text-xl tracking-[0.4em]`}
          />
        </label>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
        <button type="submit" disabled={loading} className="min-h-[52px] rounded-full bg-or px-6 py-3 text-base font-bold text-anthracite shadow-lg shadow-or/30 transition hover:bg-or-clair disabled:opacity-60">
          {loading ? "Vérification…" : "Recevoir ma carte"}
        </button>
        <button type="button" onClick={() => { setStep("form"); setError(""); setCode(""); }} className="text-xs font-semibold text-vert underline underline-offset-2">
          Changer de numéro
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={requestCode} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
        Votre prénom
        <input value={prenom} onChange={(e) => setPrenom(e.target.value)} required minLength={2} maxLength={40} placeholder="Ex. Awa" autoComplete="given-name" className={inputClass} />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
        Votre numéro de téléphone
        <input value={telephone} onChange={(e) => setTelephone(e.target.value)} required type="tel" inputMode="tel" placeholder="Ex. 77 123 45 67" autoComplete="tel" className={inputClass} />
      </label>
      <label className="flex items-start gap-2.5 text-xs leading-relaxed text-anthracite/70">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#0F5B3A]" />
        <span>J&apos;accepte de recevoir sur WhatsApp mes tampons, mes récompenses et les offres de {merchantNom}. Je peux me désinscrire à tout moment.</span>
      </label>
      {parrain && (
        <p className="rounded-xl bg-vert/5 px-4 py-2.5 text-xs text-anthracite/70">
          🎁 Vous avez été invité(e) par un ami : un tampon bonus vous attend.
        </p>
      )}
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
      <button type="submit" disabled={loading} className="min-h-[52px] rounded-full bg-or px-6 py-3 text-base font-bold text-anthracite shadow-lg shadow-or/30 transition hover:bg-or-clair disabled:opacity-60">
        {loading ? "Envoi du code…" : "Recevoir mon code"}
      </button>
      <p className="text-center text-xs text-anthracite/55">Sans application · Sans mot de passe · 10 secondes</p>
    </form>
  );
}
