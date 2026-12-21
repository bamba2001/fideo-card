"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Mode = "owner" | "staff" | "admin";

const inputClass =
  "w-full rounded-xl border border-anthracite/15 bg-creme px-4 py-3 text-sm text-anthracite placeholder:text-anthracite/40 outline-none transition focus:border-vert focus:ring-4 focus:ring-vert/15";

export function LoginForm({ initialMode = "owner", locked = false }: { initialMode?: Mode; locked?: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [telephone, setTelephone] = useState("");
  const [code, setCode] = useState("");
  const [pin, setPin] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [devCode, setDevCode] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const showDemo = process.env.NODE_ENV !== "production";

  function switchMode(m: Mode) {
    setMode(m);
    setOtpSent(false);
    setDevCode(null);
    setCode("");
    setPin("");
    setError("");
  }

  async function requestOtp() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telephone, but: mode === "admin" ? "admin" : "connexion" }),
      });
      const json = await res.json();
      if (!json.ok) { setError(json.error ?? "Une erreur est survenue."); return; }
      setOtpSent(true);
      setDevCode(typeof json.devCode === "string" ? json.devCode : null);
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau.");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telephone, code, but: mode === "admin" ? "admin" : "connexion" }),
      });
      const json = await res.json();
      if (!json.ok) { setError(json.error ?? "Code incorrect."); return; }
      router.push(json.redirect ?? "/app");
      router.refresh();
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau.");
    } finally {
      setLoading(false);
    }
  }

  async function loginPin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telephone, pin }),
      });
      const json = await res.json();
      if (!json.ok) { setError(json.error ?? "Numéro ou code PIN incorrect."); return; }
      router.push(json.redirect ?? "/app");
      router.refresh();
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau.");
    } finally {
      setLoading(false);
    }
  }

  const tabs: { id: Mode; label: string }[] = [
    { id: "owner", label: "Commerçant" },
    { id: "staff", label: "Employé" },
    { id: "admin", label: "Admin" },
  ];

  return (
    <div className="rounded-3xl bg-white p-6 shadow-xl shadow-vert-fonce/10 ring-1 ring-black/5 sm:p-8">
      <div className={`mb-5 flex rounded-full bg-creme p-1 text-sm font-semibold ${locked ? "hidden" : ""}`}>
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => switchMode(t.id)}
            className={`flex-1 rounded-full px-3 py-2 transition ${mode === t.id ? "bg-vert text-creme shadow-sm" : "text-anthracite/60 hover:text-vert"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {mode === "staff" ? (
        <form onSubmit={loginPin} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
            Téléphone
            <input value={telephone} onChange={(e) => setTelephone(e.target.value)} type="tel" required inputMode="tel" placeholder="+221 77 000 00 00" className={inputClass} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
            Code PIN
            <input value={pin} onChange={(e) => setPin(e.target.value)} type="password" required inputMode="numeric" pattern="\d{4,6}" maxLength={6} placeholder="4 chiffres" className={inputClass} />
          </label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
          <button type="submit" disabled={loading} className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-vert px-6 py-3 text-sm font-bold text-creme shadow-lg shadow-vert/20 transition hover:-translate-y-0.5 hover:bg-vert-fonce disabled:translate-y-0 disabled:opacity-60">
            {loading ? (<><span className="spinner mr-2 h-4 w-4" aria-hidden="true" />Connexion…</>) : "Ouvrir le scanner"}
          </button>
        </form>
      ) : !otpSent ? (
        <form onSubmit={(e) => { e.preventDefault(); requestOtp(); }} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
            Numéro WhatsApp
            <input value={telephone} onChange={(e) => setTelephone(e.target.value)} type="tel" required inputMode="tel" placeholder="+221 77 000 00 00" autoComplete="tel" className={inputClass} />
          </label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
          <button type="submit" disabled={loading} className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-or px-6 py-3 text-sm font-bold text-anthracite shadow-lg shadow-or/30 transition hover:-translate-y-0.5 hover:bg-or-clair disabled:translate-y-0 disabled:opacity-60">
            {loading ? (<><span className="spinner mr-2 h-4 w-4" aria-hidden="true" />Envoi du code…</>) : "Recevoir mon code"}
          </button>
          <p className="text-center text-xs text-anthracite/55">
            Vous recevez un code à 6 chiffres sur WhatsApp. Pas de mot de passe.
          </p>
        </form>
      ) : (
        <form onSubmit={verifyOtp} className="flex flex-col gap-4">
          {devCode && (
            <p className="rounded-xl bg-or/15 px-4 py-3 text-sm text-anthracite">
              <strong>Mode démo :</strong> aucun WhatsApp réel n&apos;est configuré. Votre code est <strong className="tracking-widest">{devCode}</strong>.
            </p>
          )}
          <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
            Code reçu
            <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" required maxLength={6} placeholder="6 chiffres" className={`${inputClass} text-center text-lg tracking-[0.4em]`} />
          </label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
          <button type="submit" disabled={loading} className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-vert px-6 py-3 text-sm font-bold text-creme shadow-lg shadow-vert/20 transition hover:-translate-y-0.5 hover:bg-vert-fonce disabled:translate-y-0 disabled:opacity-60">
            {loading ? (<><span className="spinner mr-2 h-4 w-4" aria-hidden="true" />Vérification…</>) : "Se connecter"}
          </button>
          <div className="flex items-center justify-between text-xs">
            <button type="button" onClick={() => { setOtpSent(false); setDevCode(null); setCode(""); setError(""); }} className="font-semibold text-vert underline underline-offset-2">
              Changer de numéro
            </button>
            <button type="button" onClick={requestOtp} disabled={loading} className="font-semibold text-anthracite/60 underline underline-offset-2 hover:text-vert disabled:opacity-50">
              Renvoyer le code
            </button>
          </div>
        </form>
      )}

      {showDemo && (
        <div className="mt-6 rounded-2xl bg-creme p-4 text-xs leading-relaxed text-anthracite/70">
          {locked ? (
            <>
              <p className="font-semibold text-anthracite">Accès de démonstration</p>
              <p className="mt-1">
                Numéro équipe : <strong>+221 77 000 00 01</strong> — le code s’affiche à l’écran en mode démo.
              </p>
              <p className="mt-1 text-anthracite/55">
                Vous cherchez votre espace commerce ?{" "}
                <Link href="/connexion" className="font-semibold text-vert underline underline-offset-2">
                  Connexion commerçant
                </Link>
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold text-anthracite">Comptes de démonstration</p>
              <p className="mt-1">Commerçant (Salon Awa Coiffure) : <strong>+221 77 123 45 67</strong> — code à l’écran en mode démo.</p>
              <p>Employé : <strong>+221 77 123 45 68</strong> — PIN <strong>2345</strong>.</p>
              <p>Admin Fidéo : <strong>+221 77 000 00 01</strong> — onglet Admin.</p>
            </>
          )}
        </div>
      )}

      {!locked && (
        <p className="mt-5 text-center text-sm text-anthracite/60">
          Pas encore de carte ?{" "}
          <Link href="/inscription" className="font-semibold text-vert underline underline-offset-2">Créer ma carte gratuitement</Link>
        </p>
      )}
    </div>
  );
}
