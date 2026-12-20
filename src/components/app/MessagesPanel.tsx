"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CULTURAL_CALENDAR, SEGMENTS, type SegmentKey } from "@/lib/templates";
import { dateFr } from "@/lib/ui";

type Campaign = { id: number; nom: string; segment: string; canal: string; message: string; statut: string; nb_envoyes: number; created_at: string };
type MessageLog = { id: number; telephone: string; contenu: string; statut: string; modele: string; envoye_le: string };

type Props = {
  campaigns: Campaign[];
  messages: MessageLog[];
  counts: Record<string, number>;
  canCampaigns: boolean;
  canRelances: boolean;
  planNom: string;
  simulated: boolean;
};

const inputClass =
  "w-full rounded-xl border border-anthracite/15 bg-creme px-3.5 py-2.5 text-sm text-anthracite outline-none focus:border-vert focus:ring-4 focus:ring-vert/15";

export function MessagesPanel({ campaigns, messages, counts, canCampaigns, canRelances, planNom, simulated }: Props) {
  const router = useRouter();
  const [nom, setNom] = useState("");
  const [segment, setSegment] = useState<SegmentKey>("tous");
  const [canal, setCanal] = useState("whatsapp");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  function applyTemplate(t: (typeof CULTURAL_CALENDAR)[number]) {
    setNom(`Offre ${t.nom}`);
    setMessage(t.message);
    setSegment("tous");
  }

  async function createCampaign(sendNow: boolean) {
    setBusy(sendNow ? "send" : "save");
    setError("");
    setFeedback("");
    try {
      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nom, segment, canal, message }),
      });
      const json = await res.json();
      if (!json.ok) { setError(json.error ?? "Erreur."); return; }
      if (sendNow) {
        const r2 = await fetch(`/api/campaigns/${json.id}/send`, { method: "POST" });
        const j2 = await r2.json();
        if (!j2.ok) { setError(j2.error ?? "Envoi impossible."); router.refresh(); return; }
        setFeedback(j2.message);
        setNom("");
        setMessage("");
      } else {
        setFeedback("Campagne enregistrée en brouillon.");
      }
      router.refresh();
    } catch {
      setError("Connexion impossible. Réessayez.");
    } finally {
      setBusy("");
    }
  }

  async function sendExisting(id: number) {
    setBusy(`c${id}`);
    setError("");
    setFeedback("");
    const res = await fetch(`/api/campaigns/${id}/send`, { method: "POST" });
    const json = await res.json();
    setBusy("");
    if (!json.ok) { setError(json.error ?? "Envoi impossible."); return; }
    setFeedback(json.message);
    router.refresh();
  }

  async function runAutomations() {
    setBusy("auto");
    setError("");
    setFeedback("");
    const res = await fetch("/api/automations", { method: "POST" });
    const json = await res.json();
    setBusy("");
    if (!json.ok) { setError(json.error ?? "Erreur."); return; }
    setFeedback(`${json.message} Relances : ${json.relances} · Anniversaires : ${json.anniversaires} · Récompenses prêtes : ${json.recompenses}.`);
    router.refresh();
  }

  const preview = message
    .replaceAll("{prenom}", "Awa")
    .replaceAll("{commerce}", "votre commerce")
    .replaceAll("{offre}", "notre offre du moment");

  return (
    <div className="flex flex-col gap-5">
      {simulated && (
        <p className="rounded-2xl bg-or/15 px-4 py-3 text-sm text-anthracite ring-1 ring-or/40">
          <strong>Mode démo :</strong> WhatsApp Business n&apos;est pas encore branché. Les messages sont enregistrés dans le journal ci-dessous avec le statut « simulé ». Ajoutez <code>WHATSAPP_TOKEN</code> et <code>WHATSAPP_PHONE_NUMBER_ID</code> dans <code>.env.local</code> pour un envoi réel.
        </p>
      )}

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-anthracite">Relances automatiques</h2>
            <p className="mt-0.5 text-sm text-anthracite/60">
              Clients inactifs, anniversaires du mois et récompenses prêtes. Un seul message par client et par période.
            </p>
          </div>
          <button
            type="button"
            onClick={runAutomations}
            disabled={!canRelances || busy === "auto"}
            className="min-h-[46px] rounded-full bg-vert px-5 py-2.5 text-sm font-bold text-creme transition hover:bg-vert-fonce disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy === "auto" ? "Envoi en cours…" : "Lancer les relances maintenant"}
          </button>
        </div>
        {!canRelances && (
          <p className="mt-3 rounded-xl bg-creme px-4 py-3 text-xs text-anthracite/65">
            🔒 Les relances automatiques sont incluses dans le plan Pro (votre plan : {planNom}).{" "}
            <a href="/app/abonnement" className="font-semibold text-vert underline underline-offset-2">Passer au Pro</a>
          </p>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-5">
        <section className="flex flex-col gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:col-span-3">
          <h2 className="font-bold text-anthracite">Nouvelle campagne</h2>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-anthracite/50">Calendrier culturel — modèles prêts</p>
            <div className="flex flex-wrap gap-2">
              {CULTURAL_CALENDAR.map((t) => (
                <button key={t.id} type="button" onClick={() => applyTemplate(t)} className="rounded-full bg-creme px-3 py-1.5 text-xs font-semibold text-anthracite/75 ring-1 ring-black/5 transition hover:bg-vert hover:text-creme">
                  {t.emoji} {t.nom}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
              Nom de la campagne
              <input value={nom} onChange={(e) => setNom(e.target.value)} maxLength={80} placeholder="Ex. Offre Tabaski" className={inputClass} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
              Segment
              <select value={segment} onChange={(e) => setSegment(e.target.value as SegmentKey)} className={inputClass}>
                {(Object.keys(SEGMENTS) as SegmentKey[]).map((k) => (
                  <option key={k} value={k}>{SEGMENTS[k]} ({counts[k] ?? 0})</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
              Canal
              <select value={canal} onChange={(e) => setCanal(e.target.value)} className={inputClass}>
                <option value="whatsapp">WhatsApp</option>
                <option value="sms">SMS (secours)</option>
                <option value="pwa">Notification PWA</option>
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
            Message
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} maxLength={600} placeholder="Écrivez votre message…" className={inputClass} />
            <span className="text-xs font-normal text-anthracite/50">
              Variables : {"{prenom}"}, {"{commerce}"}, {"{offre}"}. {message.length}/600 caractères.
            </span>
          </label>

          {preview && (
            <div className="rounded-2xl bg-[#e7f6ec] p-3 text-sm text-anthracite">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-vert">Aperçu WhatsApp</p>
              <p className="whitespace-pre-wrap">{preview}</p>
            </div>
          )}

          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
          {feedback && <p className="rounded-xl bg-vert/10 px-4 py-3 text-sm font-medium text-vert">{feedback}</p>}

          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => createCampaign(true)} disabled={!canCampaigns || busy !== "" || message.trim().length < 5} className="min-h-[48px] rounded-full bg-or px-5 py-2.5 text-sm font-bold text-anthracite shadow-md shadow-or/30 transition hover:bg-or-clair disabled:cursor-not-allowed disabled:opacity-50">
              {busy === "send" ? "Envoi en cours…" : "Enregistrer et envoyer"}
            </button>
            <button type="button" onClick={() => createCampaign(false)} disabled={!canCampaigns || busy !== "" || message.trim().length < 5} className="min-h-[48px] rounded-full border border-anthracite/15 px-5 py-2.5 text-sm font-semibold text-anthracite/75 transition hover:border-vert hover:text-vert disabled:opacity-50">
              {busy === "save" ? "Enregistrement…" : "Enregistrer en brouillon"}
            </button>
          </div>
          {!canCampaigns && (
            <p className="rounded-xl bg-creme px-4 py-3 text-xs text-anthracite/65">
              🔒 Les campagnes WhatsApp sont disponibles à partir du plan Starter (votre plan : {planNom}).{" "}
              <a href="/app/abonnement" className="font-semibold text-vert underline underline-offset-2">Voir les plans</a>
            </p>
          )}
        </section>

        <section className="flex flex-col gap-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:col-span-2">
          <h2 className="font-bold text-anthracite">Campagnes</h2>
          {campaigns.length === 0 && <p className="text-sm text-anthracite/50">Aucune campagne pour le moment.</p>}
          {campaigns.map((c) => (
            <div key={c.id} className="rounded-xl bg-creme p-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-anthracite">{c.nom}</p>
                  <p className="text-xs text-anthracite/55">{SEGMENTS[c.segment as SegmentKey] ?? c.segment} · {c.canal} · {dateFr(c.created_at)}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${c.statut === "envoye" ? "bg-vert/10 text-vert" : "bg-or/25 text-anthracite"}`}>
                  {c.statut === "envoye" ? `Envoyée · ${c.nb_envoyes}` : "Brouillon"}
                </span>
              </div>
              <p className="mt-2 line-clamp-2 text-xs text-anthracite/65">{c.message}</p>
              {c.statut !== "envoye" && (
                <button type="button" onClick={() => sendExisting(c.id)} disabled={!canCampaigns || busy !== ""} className="mt-2 rounded-full bg-vert px-3 py-1.5 text-xs font-bold text-creme disabled:opacity-50">
                  {busy === `c${c.id}` ? "Envoi…" : "Envoyer maintenant"}
                </button>
              )}
            </div>
          ))}
        </section>
      </div>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <h2 className="font-bold text-anthracite">Journal des messages</h2>
        <p className="mt-0.5 text-xs text-anthracite/55">Bienvenue, passages, récompenses, relances et campagnes.</p>
        <div className="mt-3 divide-y divide-anthracite/5">
          {messages.length === 0 && <p className="py-4 text-sm text-anthracite/50">Aucun message envoyé.</p>}
          {messages.map((m) => (
            <div key={m.id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
              <div className="min-w-0">
                <p className="text-anthracite/80">{m.contenu}</p>
                <p className="mt-0.5 text-xs text-anthracite/45">{m.telephone} · {m.modele} · {dateFr(m.envoye_le, true)}</p>
              </div>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${m.statut === "envoye" ? "bg-vert/10 text-vert" : m.statut === "echec" ? "bg-red-50 text-red-600" : "bg-anthracite/5 text-anthracite/55"}`}>
                {m.statut}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
