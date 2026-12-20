"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { canCancelVisit, timeAgo } from "@/lib/ui";

type Reward = { id: number; seuil: number; libelle: string; type: string };
type Recent = { id: number; prenom: string; valeur: number; montant: number; statut: string; motif: string | null; created_at: string };
type ResultData = {
  visitId?: number; membershipId: number; client: string; gain: number; solde: number; niveau: string;
  rewardReady: boolean; reste: number; seuil: number; unite: string; message?: string; duplicate?: boolean;
};

type Props = {
  type: "stamps" | "points" | "tiers";
  rewards: Reward[];
  params: { trancheFcfa: number; pointsParTranche: number; plafondJour: number; tampons: number };
  recent: Recent[];
};

interface BarcodeDetectorLike {
  detect(source: HTMLVideoElement): Promise<{ rawValue: string }[]>;
}

export function Scanner({ type, rewards, params, recent }: Props) {
  const router = useRouter();
  const [mode, setMode] = useState<"phone" | "qr">("phone");
  const [telephone, setTelephone] = useState("");
  const [montant, setMontant] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [result, setResult] = useState<ResultData | null>(null);
  const [cameraInfo, setCameraInfo] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const busyRef = useRef(false);

  const isPoints = type !== "stamps";
  const unit = isPoints ? "points" : "tampons";
  const finalReward = rewards.find((r) => r.type === "final");

  async function submitVisit(payload: { telephone?: string; qr_token?: string }) {
    if (busyRef.current) return;
    busyRef.current = true;
    setLoading(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...payload,
          montant: isPoints ? Number(montant) || 0 : 0,
          idempotency_key: crypto.randomUUID(),
        }),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error ?? "Une erreur est survenue.");
        return;
      }
      setResult(json as ResultData);
      setTelephone("");
      setMontant("");
      router.refresh();
    } catch {
      setError("Connexion impossible. Vérifiez le réseau et réessayez.");
    } finally {
      setLoading(false);
      busyRef.current = false;
    }
  }

  /* Scan caméra : BarcodeDetector (Chromium). Repli : saisie du numéro. */
  useEffect(() => {
    if (mode !== "qr" || result) return;
    let stream: MediaStream | null = null;
    let raf = 0;
    let stopped = false;
    const w = window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => BarcodeDetectorLike };

    async function start() {
      if (!w.BarcodeDetector) {
        setCameraInfo("Le scan caméra n'est pas disponible sur ce navigateur. Saisissez le numéro du client.");
        return;
      }
      try {
        setCameraInfo("Ouverture de la caméra…");
        const detector = new w.BarcodeDetector({ formats: ["qr_code"] });
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();
        setCameraInfo("Visez le QR code affiché sur la carte du client.");
        const loop = async () => {
          if (stopped || !videoRef.current) return;
          try {
            if (videoRef.current.readyState >= 2) {
              const codes = await detector.detect(videoRef.current);
              if (codes.length > 0 && codes[0].rawValue.startsWith("FIDEO:")) {
                stopped = true;
                await submitVisit({ qr_token: codes[0].rawValue });
                return;
              }
            }
          } catch {
            // image non prête : on réessaie
          }
          raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
      } catch {
        setCameraInfo("Impossible d'ouvrir la caméra. Autorisez l'accès ou saisissez le numéro.");
      }
    }
    start();
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, result]);

  async function cancelVisit(id: number) {
    const motif = window.prompt("Motif de l'annulation :", "Erreur de saisie");
    if (motif === null) return;
    const res = await fetch(`/api/visits/${id}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ motif }),
    });
    const json = await res.json();
    if (!json.ok) setError(json.error ?? "Annulation impossible.");
    else { setNotice("Passage annulé. Le solde du client a été corrigé."); router.refresh(); }
  }

  async function redeem() {
    if (!result) return;
    const res = await fetch("/api/redemptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ membership_id: result.membershipId }),
    });
    const json = await res.json();
    if (!json.ok) { setError(json.error ?? "Impossible d'utiliser la récompense."); return; }
    setResult({ ...result, solde: json.solde, rewardReady: false, message: json.message });
    setNotice(`Récompense remise : ${json.libelle}.`);
    router.refresh();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-5">
      <div className="flex flex-col gap-4 lg:col-span-3">
        {notice && <p className="rounded-xl bg-vert/10 px-4 py-3 text-sm font-medium text-vert">{notice}</p>}

        {result ? (
          <div className="animate-pop rounded-3xl bg-vert p-6 text-creme shadow-xl">
            <p className="text-sm font-medium uppercase tracking-widest text-or">
              {result.duplicate ? "Passage déjà enregistré" : "Passage validé"}
            </p>
            <h2 className="mt-1 text-2xl font-bold">
              {result.client} · +{result.gain} {result.unite}
            </h2>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="rounded-full bg-white/15 px-3 py-1 font-semibold">
                Solde : {result.solde} {result.unite}
              </span>
              <span className="rounded-full bg-or px-3 py-1 font-bold text-anthracite">Niveau {result.niveau}</span>
              {result.rewardReady && (
                <span className="rounded-full bg-white px-3 py-1 font-bold text-vert">🎁 Récompense prête !</span>
              )}
            </div>
            {result.message && (
              <div className="mt-4 rounded-2xl bg-vert-fonce/60 p-4 text-sm">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-or">Message WhatsApp envoyé au client</p>
                <p className="text-creme/90">{result.message}</p>
              </div>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              {result.rewardReady && (
                <button type="button" onClick={redeem} className="min-h-[46px] rounded-full bg-or px-5 py-2.5 text-sm font-bold text-anthracite transition hover:bg-or-clair">
                  🎁 Remettre la récompense
                </button>
              )}
              <button type="button" onClick={() => { setResult(null); setError(""); }} className="min-h-[46px] rounded-full bg-white px-5 py-2.5 text-sm font-bold text-vert transition hover:bg-creme">
                Nouveau passage
              </button>
            </div>
            {error && <p role="alert" className="mt-3 rounded-xl bg-white/95 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
          </div>
        ) : (
          <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-6">
            <div className="mb-4 flex rounded-full bg-creme p-1 text-sm font-semibold">
              <button type="button" onClick={() => { setMode("phone"); setError(""); }} className={`flex-1 rounded-full px-3 py-2 transition ${mode === "phone" ? "bg-vert text-creme" : "text-anthracite/60"}`}>
                Saisir le numéro
              </button>
              <button type="button" onClick={() => { setMode("qr"); setError(""); }} className={`flex-1 rounded-full px-3 py-2 transition ${mode === "qr" ? "bg-vert text-creme" : "text-anthracite/60"}`}>
                Scanner le QR
              </button>
            </div>

            {mode === "phone" ? (
              <form
                onSubmit={(e) => { e.preventDefault(); submitVisit({ telephone }); }}
                className="flex flex-col gap-4"
              >
                <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
                  Numéro du client
                  <input
                    value={telephone}
                    onChange={(e) => setTelephone(e.target.value)}
                    type="tel"
                    inputMode="tel"
                    required
                    placeholder="Ex. 77 000 01 01"
                    className="w-full rounded-xl border border-anthracite/15 bg-creme px-4 py-3.5 text-lg font-semibold tracking-wide text-anthracite outline-none focus:border-vert focus:ring-4 focus:ring-vert/15"
                  />
                </label>
                {isPoints && (
                  <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
                    Montant de l&apos;achat (FCFA)
                    <input
                      value={montant}
                      onChange={(e) => setMontant(e.target.value)}
                      type="number"
                      inputMode="numeric"
                      min={params.trancheFcfa}
                      step={50}
                      required
                      placeholder={`Min. ${params.trancheFcfa} FCFA`}
                      className="w-full rounded-xl border border-anthracite/15 bg-creme px-4 py-3.5 text-lg font-semibold text-anthracite outline-none focus:border-vert focus:ring-4 focus:ring-vert/15"
                    />
                  </label>
                )}
                <p className="text-xs text-anthracite/55">
                  {isPoints
                    ? `${params.pointsParTranche} point(s) par tranche de ${params.trancheFcfa} FCFA.`
                    : `+1 tampon par passage. Plafond : ${params.plafondJour} passage(s) par jour et par client.`}
                </p>
                <button type="submit" disabled={loading} className="min-h-[52px] rounded-full bg-or px-6 py-3 text-base font-bold text-anthracite shadow-lg shadow-or/30 transition hover:bg-or-clair disabled:opacity-60">
                  {loading ? "Validation…" : "Valider le passage"}
                </button>
              </form>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="relative overflow-hidden rounded-2xl bg-anthracite">
                  <video ref={videoRef} playsInline muted className="h-64 w-full object-cover" />
                  <div className="pointer-events-none absolute inset-8 rounded-2xl border-2 border-or/80" />
                </div>
                <p className="text-sm text-anthracite/60">{cameraInfo || "Préparation de la caméra…"}</p>
                {isPoints && (
                  <label className="flex flex-col gap-1.5 text-sm font-medium text-anthracite">
                    Montant de l&apos;achat (FCFA)
                    <input
                      value={montant}
                      onChange={(e) => setMontant(e.target.value)}
                      type="number"
                      inputMode="numeric"
                      min={params.trancheFcfa}
                      step={50}
                      placeholder={`Min. ${params.trancheFcfa} FCFA`}
                      className="w-full rounded-xl border border-anthracite/15 bg-creme px-4 py-3 text-anthracite outline-none focus:border-vert focus:ring-4 focus:ring-vert/15"
                    />
                  </label>
                )}
                <p className="text-xs text-anthracite/50">
                  Le QR de la carte client change toutes les minutes : une capture d&apos;écran ancienne est refusée.
                </p>
              </div>
            )}

            {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
          </div>
        )}

        <div className="rounded-2xl bg-white p-5 text-sm shadow-sm ring-1 ring-black/5">
          <p className="font-semibold text-anthracite">Récompenses de la carte</p>
          <ul className="mt-2 flex flex-col gap-1.5 text-anthracite/70">
            {rewards.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3">
                <span>{r.type === "final" ? "🎁" : "⭐"} {r.libelle}</span>
                <span className="shrink-0 font-semibold text-anthracite">{r.seuil} {unit}</span>
              </li>
            ))}
          </ul>
          {finalReward && <p className="mt-2 text-xs text-anthracite/50">Annulation possible pendant 10 minutes après un passage.</p>}
        </div>
      </div>

      <aside className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:col-span-2">
        <h2 className="font-bold text-anthracite">Passages récents</h2>
        <div className="mt-3 divide-y divide-anthracite/5">
          {recent.length === 0 && <p className="py-4 text-sm text-anthracite/50">Aucun passage enregistré.</p>}
          {recent.map((v) => {
            const cancelable = canCancelVisit(v.statut, v.created_at);
            return (
              <div key={v.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className={`truncate font-semibold ${v.statut === "cancelled" ? "text-anthracite/40 line-through" : "text-anthracite"}`}>{v.prenom}</p>
                  <p className="text-xs text-anthracite/50">
                    {timeAgo(v.created_at)} · {v.statut === "cancelled" ? `annulé (${v.motif ?? "—"})` : `+${v.valeur} ${unit}`}
                  </p>
                </div>
                {cancelable && (
                  <button type="button" onClick={() => cancelVisit(v.id)} className="shrink-0 rounded-full border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50">
                    Annuler
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
