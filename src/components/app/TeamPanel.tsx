"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { dateFr, phoneFr } from "@/lib/ui";

type Employee = { id: number; nom: string; telephone: string; role: string; created_at: string; locked: boolean; failed_attempts: number };
type Store = { id: number; nom: string; adresse: string; quartier: string; ville: string };
type Log = { id: number; acteur: string; action: string; entite: string; details: string; created_at: string };

type Props = {
  employees: Employee[];
  stores: Store[];
  logs: Log[];
  canEmployees: boolean;
  canStores: boolean;
  planNom: string;
  currentUserId: number;
};

const inputClass =
  "w-full rounded-xl border border-anthracite/15 bg-creme px-3.5 py-2.5 text-sm text-anthracite outline-none focus:border-vert focus:ring-4 focus:ring-vert/15";

export function TeamPanel({ employees, stores, logs, canEmployees, canStores, planNom, currentUserId }: Props) {
  const router = useRouter();
  const [empNom, setEmpNom] = useState("");
  const [empTel, setEmpTel] = useState("");
  const [empPin, setEmpPin] = useState("");
  const [storeNom, setStoreNom] = useState("");
  const [storeAdresse, setStoreAdresse] = useState("");
  const [storeQuartier, setStoreQuartier] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function call(method: "POST" | "DELETE", body: Record<string, unknown>, okMsg?: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch("/api/team", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = await res.json();
      if (!json.ok) { setError(json.error ?? "Erreur."); return; }
      if (okMsg) setMessage(json.message ?? okMsg);
      router.refresh();
    } catch {
      setError("Connexion impossible. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  async function addEmployee(e: React.FormEvent) {
    e.preventDefault();
    await call("POST", { kind: "employee", nom: empNom, telephone: empTel, pin: empPin });
    setEmpNom(""); setEmpTel(""); setEmpPin("");
  }
  async function addStore(e: React.FormEvent) {
    e.preventDefault();
    await call("POST", { kind: "store", nom: storeNom, adresse: storeAdresse, quartier: storeQuartier });
    setStoreNom(""); setStoreAdresse(""); setStoreQuartier("");
  }

  return (
    <div className="flex flex-col gap-5">
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
      {message && <p className="rounded-xl bg-vert/10 px-4 py-3 text-sm font-medium text-vert">{message}</p>}

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <h2 className="font-bold text-anthracite">Employés</h2>
        <p className="mt-0.5 text-sm text-anthracite/60">Chaque employé valide les passages avec son numéro et son code PIN.</p>
        <div className="mt-3 divide-y divide-anthracite/5">
          {employees.map((u) => (
            <div key={u.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <div>
                <p className="font-semibold text-anthracite">
                  {u.nom} {u.id === currentUserId && <span className="text-xs font-normal text-anthracite/45">(vous)</span>}
                </p>
                <p className="text-xs text-anthracite/50">{phoneFr(u.telephone)} · depuis {dateFr(u.created_at)}</p>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                {u.locked && (
                  <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-red-600 ring-1 ring-red-200">
                    Verrouillé
                  </span>
                )}
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${u.role === "owner" ? "bg-or/25 text-anthracite" : "bg-vert/10 text-vert"}`}>
                  {u.role === "owner" ? "Propriétaire" : "Employé"}
                </span>
                {u.locked && (
                  <button type="button" disabled={busy} onClick={() => call("POST", { kind: "unlock", id: u.id }, "Compte déverrouillé.")} className="rounded-full bg-vert/10 px-2.5 py-1 text-xs font-semibold text-vert hover:bg-vert hover:text-creme disabled:opacity-60">
                    Déverrouiller
                  </button>
                )}
                {u.role === "staff" && (
                  <button type="button" disabled={busy} onClick={() => call("DELETE", { kind: "employee", id: u.id }, "Employé retiré.")} className="rounded-full px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50">
                    Retirer
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        {canEmployees ? (
          <form onSubmit={addEmployee} className="mt-4 grid gap-2 rounded-2xl bg-creme p-3 sm:grid-cols-12 sm:items-end">
            <label className="flex flex-col gap-1 text-xs font-medium text-anthracite/70 sm:col-span-4">
              Nom
              <input value={empNom} onChange={(e) => setEmpNom(e.target.value)} required minLength={2} placeholder="Ex. Fatou Sarr" className={inputClass} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-anthracite/70 sm:col-span-4">
              Téléphone
              <input value={empTel} onChange={(e) => setEmpTel(e.target.value)} required type="tel" placeholder="+221 77 000 00 00" className={inputClass} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-anthracite/70 sm:col-span-2">
              PIN (4 chiffres)
              <input value={empPin} onChange={(e) => setEmpPin(e.target.value)} required inputMode="numeric" pattern="\d{4,6}" maxLength={6} placeholder="1234" className={inputClass} />
            </label>
            <button type="submit" disabled={busy} className="min-h-[44px] rounded-full bg-vert px-4 py-2.5 text-sm font-bold text-creme disabled:opacity-60 sm:col-span-2">
              Ajouter
            </button>
          </form>
        ) : (
          <p className="mt-3 rounded-xl bg-creme px-4 py-3 text-xs text-anthracite/65">
            🔒 Les comptes employés sont disponibles avec le plan Pro (votre plan : {planNom}).{" "}
            <a href="/app/abonnement" className="font-semibold text-vert underline underline-offset-2">Passer au Pro</a>
          </p>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <h2 className="font-bold text-anthracite">Boutiques</h2>
        <p className="mt-0.5 text-sm text-anthracite/60">Une seule carte pour toutes vos boutiques, avec les passages par boutique (plan Pro).</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {stores.map((st) => (
            <div key={st.id} className="flex items-start justify-between gap-2 rounded-xl bg-creme p-3.5 text-sm">
              <div>
                <p className="font-semibold text-anthracite">🏪 {st.nom}</p>
                <p className="text-xs text-anthracite/55">{[st.adresse, st.quartier, st.ville].filter(Boolean).join(" · ")}</p>
              </div>
              {stores.length > 1 && (
                <button type="button" disabled={busy} onClick={() => call("DELETE", { kind: "store", id: st.id }, "Boutique retirée.")} className="shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50">
                  Retirer
                </button>
              )}
            </div>
          ))}
        </div>
        {canStores ? (
          <form onSubmit={addStore} className="mt-4 grid gap-2 rounded-2xl bg-creme p-3 sm:grid-cols-12 sm:items-end">
            <label className="flex flex-col gap-1 text-xs font-medium text-anthracite/70 sm:col-span-4">
              Nom de la boutique
              <input value={storeNom} onChange={(e) => setStoreNom(e.target.value)} required minLength={2} placeholder="Ex. Awa Coiffure Point E" className={inputClass} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-anthracite/70 sm:col-span-4">
              Adresse
              <input value={storeAdresse} onChange={(e) => setStoreAdresse(e.target.value)} placeholder="Ex. Rue 12" className={inputClass} />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-anthracite/70 sm:col-span-2">
              Quartier
              <input value={storeQuartier} onChange={(e) => setStoreQuartier(e.target.value)} placeholder="Ex. Point E" className={inputClass} />
            </label>
            <button type="submit" disabled={busy} className="min-h-[44px] rounded-full bg-vert px-4 py-2.5 text-sm font-bold text-creme disabled:opacity-60 sm:col-span-2">
              Ajouter
            </button>
          </form>
        ) : (
          <p className="mt-3 rounded-xl bg-creme px-4 py-3 text-xs text-anthracite/65">
            🔒 Les boutiques multiples sont disponibles avec le plan Pro (votre plan : {planNom}).
          </p>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <h2 className="font-bold text-anthracite">Journal d&apos;activité</h2>
        <p className="mt-0.5 text-xs text-anthracite/55">Toute action sensible est enregistrée : validations, annulations, carte, équipe, abonnement.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-anthracite/10 text-xs uppercase tracking-wide text-anthracite/45">
                <th className="py-2 pr-3 font-semibold">Date</th>
                <th className="py-2 pr-3 font-semibold">Acteur</th>
                <th className="py-2 pr-3 font-semibold">Action</th>
                <th className="py-2 font-semibold">Détails</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-anthracite/5">
              {logs.length === 0 && <tr><td colSpan={4} className="py-4 text-anthracite/50">Aucune activité.</td></tr>}
              {logs.map((l) => (
                <tr key={l.id}>
                  <td className="py-2 pr-3 whitespace-nowrap text-xs text-anthracite/55">{dateFr(l.created_at, true)}</td>
                  <td className="py-2 pr-3 font-medium text-anthracite">{l.acteur}</td>
                  <td className="py-2 pr-3"><span className="rounded-full bg-creme px-2 py-0.5 text-xs text-anthracite/70">{l.action}</span></td>
                  <td className="max-w-[260px] truncate py-2 text-xs text-anthracite/50">{l.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
