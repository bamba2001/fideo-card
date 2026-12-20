"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Offer = { id: number; titre: string; texte: string };

export function OffersManager({ offers }: { offers: Offer[] }) {
  const router = useRouter();
  const [titre, setTitre] = useState("");
  const [texte, setTexte] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titre, texte }),
    });
    const json = await res.json();
    setBusy(false);
    if (!json.ok) { setError(json.error ?? "Erreur."); return; }
    setTitre("");
    setTexte("");
    router.refresh();
  }

  async function remove(id: number) {
    await fetch("/api/offers", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    router.refresh();
  }

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
      <h2 className="font-bold text-anthracite">Offres affichées sur les cartes clients</h2>
      <p className="mt-1 text-xs text-anthracite/55">Ex. « Tabaski : -10 % sur les tresses ». Les clients les voient dans « Mes cartes ».</p>
      <div className="mt-3 flex flex-col gap-2">
        {offers.length === 0 && <p className="text-sm text-anthracite/50">Aucune offre active.</p>}
        {offers.map((o) => (
          <div key={o.id} className="flex items-start justify-between gap-3 rounded-xl bg-creme px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-anthracite">{o.titre}</p>
              {o.texte && <p className="text-xs text-anthracite/60">{o.texte}</p>}
            </div>
            <button type="button" onClick={() => remove(o.id)} className="shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50">
              Retirer
            </button>
          </div>
        ))}
      </div>
      <form onSubmit={add} className="mt-4 grid gap-2 sm:grid-cols-12">
        <input value={titre} onChange={(e) => setTitre(e.target.value)} required minLength={3} maxLength={80} placeholder="Titre de l'offre" className="rounded-xl border border-anthracite/15 bg-creme px-3.5 py-2.5 text-sm outline-none focus:border-vert sm:col-span-4" />
        <input value={texte} onChange={(e) => setTexte(e.target.value)} maxLength={200} placeholder="Détail (optionnel)" className="rounded-xl border border-anthracite/15 bg-creme px-3.5 py-2.5 text-sm outline-none focus:border-vert sm:col-span-5" />
        <button type="submit" disabled={busy} className="min-h-[44px] rounded-full bg-vert px-4 py-2.5 text-sm font-bold text-creme disabled:opacity-60 sm:col-span-3">
          {busy ? "Ajout…" : "Publier l'offre"}
        </button>
      </form>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-red-700">{error}</p>}
    </section>
  );
}
