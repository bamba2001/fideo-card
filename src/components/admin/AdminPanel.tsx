"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { dateFr, fcfa, phoneFr } from "@/lib/ui";
import { Logo } from "@/components/Logo";
import { LogoutButton } from "@/components/app/LogoutButton";
import {
  IconCheck,
  IconCoins,
  IconReceipt,
  IconSearch,
  IconStore,
  IconUsers,
} from "@/components/icons";

type MerchantRow = {
  id: number; nom: string; metier: string; telephone: string; ville: string; quartier: string; slug: string;
  plan: string; statut: string; created_at: string; clients: number; passages: number;
};
type Preinscription = { id: number; commerce: string; metier: string; telephone: string; ville: string; statut: string; created_at: string };
type MessageRow = { id: number; telephone: string; contenu: string; statut: string; modele: string; envoye_le: string };
type PendingPayment = {
  id: number; reference: string; fournisseur: string; montant_fcfa: number; plan: string; created_at: string;
  merchant_id: number; merchant_nom: string;
};

type Props = {
  totals: { merchants: number; clients: number; passages: number; revenus: number };
  merchants: MerchantRow[];
  preinscriptions: Preinscription[];
  messages: MessageRow[];
  pendingPayments: PendingPayment[];
};

type Tab = "commerces" | "preinscriptions" | "paiements" | "messages";
type StatutFilter = "tous" | "actif" | "suspendu";

const PLAN_LABELS: Record<string, string> = { gratuit: "Gratuit", starter: "Starter", pro: "Pro" };
const STATUTS = ["nouveau", "contacte", "inscrit", "refuse"] as const;

const STATUT_PRE: Record<string, { label: string; className: string }> = {
  nouveau: { label: "Nouveau", className: "bg-or/20 text-anthracite ring-or/50" },
  contacte: { label: "Contacté", className: "bg-sky-50 text-sky-700 ring-sky-200" },
  inscrit: { label: "Inscrit", className: "bg-vert/10 text-vert ring-vert/20" },
  refuse: { label: "Refusé", className: "bg-red-50 text-red-600 ring-red-200" },
};

const AVATAR_TONES = [
  "bg-vert/10 text-vert",
  "bg-or/25 text-anthracite",
  "bg-sky-100 text-sky-700",
  "bg-violet-100 text-violet-700",
  "bg-rose-100 text-rose-700",
];

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

function toneFor(id: number) {
  return AVATAR_TONES[id % AVATAR_TONES.length];
}

export function AdminPanel({ totals, merchants, preinscriptions, messages, pendingPayments }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("commerces");
  const [query, setQuery] = useState("");
  const [statutFilter, setStatutFilter] = useState<StatutFilter>("tous");
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [busyKey, setBusyKey] = useState<string | null>(null);

  useEffect(() => {
    if (!feedback && !error) return;
    const t = setTimeout(() => {
      setFeedback("");
      setError("");
    }, 4200);
    return () => clearTimeout(t);
  }, [feedback, error]);

  async function action(key: string, body: Record<string, unknown>) {
    setBusyKey(key);
    setError("");
    setFeedback("");
    try {
      const res = await fetch("/api/admin/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!json.ok) {
        setError(json.error ?? "Une erreur est survenue.");
        return;
      }
      setFeedback(json.message ?? "Modification enregistrée.");
      setConfirmId(null);
      router.refresh();
    } catch {
      setError("Connexion impossible. Vérifiez votre réseau et réessayez.");
    } finally {
      setBusyKey(null);
    }
  }

  const stats = useMemo(() => {
    const actifs = merchants.filter((m) => m.statut === "actif").length;
    const suspendus = merchants.length - actifs;
    const nouveaux = preinscriptions.filter((p) => p.statut === "nouveau").length;
    const envoyes = messages.filter((m) => m.statut === "envoye").length;
    const echecs = messages.filter((m) => m.statut === "echec").length;
    return { actifs, suspendus, nouveaux, envoyes, echecs };
  }, [merchants, preinscriptions, messages]);

  const planStats = useMemo(() => {
    const total = Math.max(1, merchants.length);
    return [
      { key: "gratuit", label: "Gratuit", color: "bg-anthracite/25", count: merchants.filter((m) => m.plan === "gratuit").length },
      { key: "starter", label: "Starter · 5 000 F", color: "bg-or", count: merchants.filter((m) => m.plan === "starter").length },
      { key: "pro", label: "Pro · 12 000 F", color: "bg-vert", count: merchants.filter((m) => m.plan === "pro").length },
    ].map((p) => ({ ...p, pct: Math.round((p.count / total) * 100) }));
  }, [merchants]);

  const topMerchants = useMemo(
    () => [...merchants].sort((a, b) => b.passages - a.passages).slice(0, 3),
    [merchants],
  );
  const maxPassages = Math.max(1, ...topMerchants.map((m) => m.passages));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return merchants.filter((m) => {
      if (statutFilter !== "tous" && m.statut !== statutFilter) return false;
      if (!q) return true;
      return [m.nom, m.metier, m.ville, m.quartier, m.telephone, m.slug, PLAN_LABELS[m.plan] ?? m.plan]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [merchants, query, statutFilter]);

  const kpiCards = [
    {
      label: "Commerces",
      value: String(totals.merchants),
      hint: `${stats.actifs} actif${stats.actifs > 1 ? "s" : ""} · ${stats.suspendus} suspendu${stats.suspendus > 1 ? "s" : ""}`,
      icon: IconStore,
      tone: "bg-vert/10 text-vert",
      accent: "from-vert/10",
    },
    {
      label: "Clients finaux",
      value: String(totals.clients),
      hint: `sur ${totals.merchants} enseigne${totals.merchants > 1 ? "s" : ""}`,
      icon: IconUsers,
      tone: "bg-or/25 text-anthracite",
      accent: "from-or/15",
    },
    {
      label: "Passages validés",
      value: String(totals.passages),
      hint: "tous commerces confondus",
      icon: IconReceipt,
      tone: "bg-nuit/10 text-nuit",
      accent: "from-nuit/10",
    },
    {
      label: "Revenu mensuel",
      value: fcfa(totals.revenus),
      hint: "plans payants actifs (théorique)",
      icon: IconCoins,
      tone: "bg-vert/10 text-vert",
      accent: "from-vert/10",
    },
  ];

  const tabs: { id: Tab; label: string; count: number; badge?: number }[] = [
    { id: "commerces", label: "Commerces", count: merchants.length },
    { id: "preinscriptions", label: "Pré-inscriptions", count: preinscriptions.length, badge: stats.nouveaux },
    { id: "paiements", label: "Paiements", count: pendingPayments.length, badge: pendingPayments.length },
    { id: "messages", label: "Messages", count: messages.length },
  ];

  function renderMerchantActions(m: MerchantRow, compact = false) {
    const statutBusy = busyKey === `statut-${m.id}`;
    const confirming = confirmId === m.id;

    if (confirming) {
      return (
        <div className="animate-fade-in flex flex-wrap items-center gap-2 rounded-xl bg-red-50 px-3 py-2 ring-1 ring-red-200">
          <span className="text-xs font-semibold text-red-700">Suspendre {m.nom} ?</span>
          <button
            type="button"
            disabled={busyKey !== null}
            onClick={() => action(`statut-${m.id}`, { action: "merchant-update", id: m.id, plan: m.plan, statut: "suspendu" })}
            className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            {statutBusy && <span className="spinner h-3 w-3" aria-hidden="true" />}
            Oui, suspendre
          </button>
          <button
            type="button"
            disabled={busyKey !== null}
            onClick={() => setConfirmId(null)}
            className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-anthracite/70 ring-1 ring-anthracite/10 transition hover:text-anthracite"
          >
            Annuler
          </button>
        </div>
      );
    }

    return (
      <div className={`flex flex-wrap items-center gap-2 ${compact ? "" : "justify-end"}`}>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${
            m.statut === "actif"
              ? "bg-vert/10 text-vert ring-vert/20"
              : "bg-red-50 text-red-600 ring-red-200"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${m.statut === "actif" ? "bg-vert" : "bg-red-500"}`} />
          {m.statut === "actif" ? "Actif" : "Suspendu"}
        </span>
        <button
          type="button"
          disabled={busyKey !== null}
          onClick={() => {
            if (m.statut === "actif") setConfirmId(m.id);
            else action(`statut-${m.id}`, { action: "merchant-update", id: m.id, plan: m.plan, statut: "actif" });
          }}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
            m.statut === "actif"
              ? "border-anthracite/10 text-anthracite/60 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              : "border-vert/20 text-vert hover:bg-vert hover:text-creme"
          }`}
          aria-label={m.statut === "actif" ? `Suspendre ${m.nom}` : `Réactiver ${m.nom}`}
        >
          {statutBusy && <span className="spinner h-3 w-3" aria-hidden="true" />}
          {m.statut === "actif" ? "Suspendre" : "Réactiver"}
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-creme">
      {/* Barre supérieure */}
      <header className="sticky top-0 z-30 border-b border-anthracite/8 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link href="/admin" aria-label="Administration Fidéo Card" className="min-w-0 shrink-0">
              <Logo />
            </Link>
            <span className="hidden rounded-full bg-vert/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-vert sm:inline">
              Back-office
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              className="hidden rounded-full border border-anthracite/10 px-3.5 py-2 text-xs font-semibold text-anthracite/65 transition hover:border-vert/30 hover:text-vert sm:inline"
            >
              Voir le site
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        {/* Titre */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-vert">Pilotage</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-anthracite sm:text-3xl">
              Administration Fidéo Card
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-anthracite/60">
              Suivez les commerces, traitez les pré-inscriptions du site et gardez un œil sur les
              messages envoyés.
            </p>
          </div>
          <div className="flex w-full min-w-0 items-center gap-2 rounded-2xl bg-white px-4 py-3 ring-1 ring-black/5 sm:w-auto sm:shrink-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-vert text-creme">
              <IconCheck className="h-4 w-4" strokeWidth={2.6} />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-anthracite">Session admin active</p>
              <p className="text-[11px] text-anthracite/60">Données en direct de la base</p>
            </div>
          </div>
        </div>

        {/* Indicateurs */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {kpiCards.map((c, i) => (
            <div
              key={c.label}
              style={{ animationDelay: `${i * 60}ms` }}
              className="animate-fade-up group relative overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-vert/8"
            >
              <div
                className={`pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b ${c.accent} to-transparent opacity-70`}
                aria-hidden="true"
              />
              <div className="relative flex items-start justify-between gap-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-anthracite/50">
                  {c.label}
                </p>
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${c.tone}`}>
                  <c.icon className="h-5 w-5" />
                </span>
              </div>
              <p className="relative mt-3 text-[28px] font-bold leading-none tracking-tight text-anthracite tabular-nums">
                {c.value}
              </p>
              <p className="relative mt-2 text-xs text-anthracite/50">{c.hint}</p>
            </div>
          ))}
        </div>

        {/* Aperçu visuel */}
        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          <div className="animate-fade-up rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-anthracite">Répartition des plans</h2>
                <p className="text-xs text-anthracite/50">Commerces par type d’abonnement</p>
              </div>
              <span className="rounded-full bg-vert/10 px-2.5 py-1 text-[11px] font-bold text-vert">
                {merchants.length} commerce{merchants.length > 1 ? "s" : ""}
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {planStats.map((p) => (
                <div key={p.key}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-anthracite/75">{p.label}</span>
                    <span className="font-bold tabular-nums text-anthracite">
                      {p.count} <span className="font-medium text-anthracite/45">· {p.pct} %</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-creme">
                    <div
                      className={`h-full rounded-full ${p.color} transition-all duration-700`}
                      style={{ width: `${p.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="animate-fade-up rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5" style={{ animationDelay: "80ms" }}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-anthracite">Commerces les plus actifs</h2>
                <p className="text-xs text-anthracite/50">Classement par passages validés</p>
              </div>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-or/25 text-anthracite">
                <IconReceipt className="h-4 w-4" />
              </span>
            </div>
            {topMerchants.length === 0 ? (
              <p className="mt-5 text-sm text-anthracite/50">Aucun passage enregistré pour le moment.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {topMerchants.map((m, i) => (
                  <div key={m.id} className="flex items-center gap-3">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${toneFor(m.id)}`}>
                      {i + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-semibold text-anthracite">{m.nom}</span>
                        <span className="shrink-0 font-bold tabular-nums text-anthracite/70">{m.passages}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-creme">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-vert to-vert-clair transition-all duration-700"
                          style={{ width: `${Math.max(6, Math.round((m.passages / maxPassages) * 100))}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Onglets */}
        <div
          role="tablist"
          aria-label="Sections de l’administration"
          className="scrollbar-none mt-8 grid grid-cols-2 gap-1 rounded-2xl bg-white p-1.5 ring-1 ring-black/5 sm:flex sm:w-fit sm:gap-1 sm:overflow-x-auto"
        >
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={`inline-flex min-h-[42px] min-w-0 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition sm:shrink-0 sm:gap-2 sm:px-4 sm:text-sm ${
                  active
                    ? "bg-vert text-creme shadow-sm shadow-vert/25"
                    : "text-anthracite/70 hover:bg-vert/5 hover:text-vert"
                }`}
              >
                <span className="truncate">
                  <span className="sm:hidden">{t.id === "preinscriptions" ? "Demandes" : t.label}</span>
                  <span className="hidden sm:inline">{t.label}</span>
                </span>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    active ? "bg-white/15 text-creme" : "bg-anthracite/5 text-anthracite/65"
                  }`}
                >
                  {t.count}
                </span>
                {t.badge ? (
                  <span
                    className="h-2 w-2 rounded-full bg-or ring-2 ring-or/30"
                    aria-label={`${t.badge} nouveau(x)`}
                  />
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Contenu des onglets */}
        <div className="mt-4">
          {tab === "commerces" && (
            <section
              role="tabpanel"
              aria-label="Commerces"
              className="animate-fade-up overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5"
            >
              <div className="flex flex-col gap-3 border-b border-anthracite/5 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="relative w-full lg:max-w-xs">
                  <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-anthracite/35" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Rechercher un commerce…"
                    aria-label="Rechercher un commerce"
                    className="min-h-[44px] w-full rounded-xl border border-anthracite/10 bg-creme py-2.5 pl-10 pr-4 text-sm text-anthracite placeholder:text-anthracite/40 outline-none transition focus:border-vert focus:bg-white focus:ring-4 focus:ring-vert/10"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: "tous", label: "Tous" },
                      { id: "actif", label: "Actifs" },
                      { id: "suspendu", label: "Suspendus" },
                    ] as { id: StatutFilter; label: string }[]
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStatutFilter(f.id)}
                      aria-pressed={statutFilter === f.id}
                      className={`min-h-[38px] rounded-full px-3.5 text-xs font-semibold transition ${
                        statutFilter === f.id
                          ? "bg-vert/10 text-vert ring-1 ring-vert/25"
                          : "text-anthracite/55 ring-1 ring-transparent hover:bg-creme hover:text-anthracite"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {filtered.length === 0 ? (
                <div className="flex flex-col items-center px-6 py-14 text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-creme text-anthracite/40">
                    <IconStore className="h-6 w-6" />
                  </span>
                  <p className="mt-3 font-semibold text-anthracite">Aucun commerce trouvé</p>
                  <p className="mt-1 max-w-xs text-sm text-anthracite/55">
                    Essayez un autre mot-clé ou changez le filtre de statut.
                  </p>
                </div>
              ) : (
                <>
                  {/* Tableau (écrans larges) */}
                  <div className="hidden overflow-x-auto lg:block">
                    <table className="w-full text-left text-sm">
                      <caption className="sr-only">Liste des commerces inscrits</caption>
                      <thead>
                        <tr className="bg-creme/60 text-[11px] uppercase tracking-[0.1em] text-anthracite/45">
                          <th scope="col" className="px-5 py-3 font-bold">Commerce</th>
                          <th scope="col" className="px-3 py-3 font-bold">Contact</th>
                          <th scope="col" className="px-3 py-3 text-right font-bold">Clients</th>
                          <th scope="col" className="px-3 py-3 text-right font-bold">Passages</th>
                          <th scope="col" className="px-3 py-3 font-bold">Plan</th>
                          <th scope="col" className="px-5 py-3 text-right font-bold">Statut</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-anthracite/5">
                        {filtered.map((m) => (
                          <tr key={m.id} className="transition hover:bg-creme/50">
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <span
                                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${toneFor(m.id)}`}
                                  aria-hidden="true"
                                >
                                  {initials(m.nom)}
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate font-semibold text-anthracite">{m.nom}</p>
                                  <p className="truncate text-xs text-anthracite/50">
                                    {m.metier} · {[m.quartier, m.ville].filter(Boolean).join(", ")}
                                  </p>
                                  <Link
                                    href={`/c/${m.slug}`}
                                    target="_blank"
                                    className="text-[11px] font-medium text-vert/80 underline-offset-2 hover:underline"
                                  >
                                    /c/{m.slug}
                                  </Link>
                                </div>
                              </div>
                            </td>
                            <td className="px-3 py-4 text-xs leading-relaxed text-anthracite/65">
                              <span className="font-medium text-anthracite/80">{phoneFr(m.telephone)}</span>
                              <br />
                              depuis {dateFr(m.created_at)}
                            </td>
                            <td className="px-3 py-4 text-right font-semibold tabular-nums text-anthracite">{m.clients}</td>
                            <td className="px-3 py-4 text-right font-semibold tabular-nums text-anthracite">{m.passages}</td>
                            <td className="px-3 py-4">
                              <label className="sr-only" htmlFor={`plan-${m.id}`}>Plan de {m.nom}</label>
                              <div className="relative inline-flex items-center">
                                <select
                                  id={`plan-${m.id}`}
                                  value={m.plan}
                                  disabled={busyKey !== null}
                                  onChange={(e) =>
                                    action(`plan-${m.id}`, {
                                      action: "merchant-update",
                                      id: m.id,
                                      plan: e.target.value,
                                      statut: m.statut,
                                    })
                                  }
                                  className="min-h-[36px] cursor-pointer appearance-none rounded-full border border-anthracite/10 bg-creme py-1.5 pl-3 pr-8 text-xs font-bold text-anthracite outline-none transition hover:border-vert/30 focus:border-vert focus:ring-4 focus:ring-vert/10 disabled:opacity-60"
                                >
                                  {Object.entries(PLAN_LABELS).map(([k, v]) => (
                                    <option key={k} value={k}>{v}</option>
                                  ))}
                                </select>
                                <span className="pointer-events-none absolute right-3 text-[10px] text-anthracite/45">
                                  {busyKey === `plan-${m.id}` ? <span className="spinner h-3 w-3" aria-hidden="true" /> : "▾"}
                                </span>
                              </div>
                            </td>
                            <td className="px-5 py-4">{renderMerchantActions(m)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Cartes (petits écrans) */}
                  <div className="flex flex-col gap-3 p-3.5 sm:p-4 lg:hidden">
                    {filtered.map((m) => {
                      const planBusy = busyKey === `plan-${m.id}`;
                      return (
                        <article
                          key={m.id}
                          className="rounded-2xl border border-anthracite/8 bg-white p-4 shadow-sm"
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${toneFor(m.id)}`}
                              aria-hidden="true"
                            >
                              {initials(m.nom)}
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-bold text-anthracite">{m.nom}</p>
                              <p className="truncate text-xs text-anthracite/60">
                                {m.metier} · {[m.quartier, m.ville].filter(Boolean).join(", ")}
                              </p>
                              <p className="mt-0.5 break-words text-xs text-anthracite/60">
                                {phoneFr(m.telephone)} · depuis {dateFr(m.created_at)}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 grid grid-cols-2 gap-2">
                            <div className="rounded-xl bg-creme px-3 py-2">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-anthracite/45">Clients</p>
                              <p className="text-lg font-bold tabular-nums text-anthracite">{m.clients}</p>
                            </div>
                            <div className="rounded-xl bg-creme px-3 py-2">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-anthracite/45">Passages</p>
                              <p className="text-lg font-bold tabular-nums text-anthracite">{m.passages}</p>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                            <label className="flex items-center gap-2 text-xs font-semibold text-anthracite/55">
                              Plan
                              <span className="relative inline-flex items-center">
                                <select
                                  value={m.plan}
                                  disabled={busyKey !== null}
                                  onChange={(e) =>
                                    action(`plan-${m.id}`, {
                                      action: "merchant-update",
                                      id: m.id,
                                      plan: e.target.value,
                                      statut: m.statut,
                                    })
                                  }
                                  className="min-h-[36px] appearance-none rounded-full border border-anthracite/10 bg-creme py-1.5 pl-3 pr-8 text-xs font-bold text-anthracite outline-none focus:border-vert disabled:opacity-60"
                                  aria-label={`Plan de ${m.nom}`}
                                >
                                  {Object.entries(PLAN_LABELS).map(([k, v]) => (
                                    <option key={k} value={k}>{v}</option>
                                  ))}
                                </select>
                                <span className="pointer-events-none absolute right-3 text-[10px] text-anthracite/45">
                                  {planBusy ? <span className="spinner h-3 w-3" aria-hidden="true" /> : "▾"}
                                </span>
                              </span>
                            </label>
                            <Link
                              href={`/c/${m.slug}`}
                              target="_blank"
                              className="text-xs font-semibold text-vert underline underline-offset-2"
                            >
                              Voir la page
                            </Link>
                          </div>
                          <div className="mt-3 border-t border-anthracite/5 pt-3">
                            {renderMerchantActions(m, true)}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </>
              )}
            </section>
          )}

          {tab === "preinscriptions" && (
            <section
              role="tabpanel"
              aria-label="Pré-inscriptions"
              className="animate-fade-up overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-anthracite/5 px-4 py-4 sm:px-5">
                <div>
                  <h2 className="font-bold text-anthracite">Pré-inscriptions du site</h2>
                  <p className="text-xs text-anthracite/55">
                    {preinscriptions.length} demande{preinscriptions.length > 1 ? "s" : ""} · {stats.nouveaux} à traiter
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {STATUTS.map((s) => {
                    const count = preinscriptions.filter((p) => p.statut === s).length;
                    return (
                      <span
                        key={s}
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 ${STATUT_PRE[s].className}`}
                        title={STATUT_PRE[s].label}
                      >
                        {count}
                      </span>
                    );
                  })}
                </div>
              </div>

              {preinscriptions.length === 0 ? (
                <div className="flex flex-col items-center px-6 py-14 text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-creme text-anthracite/40">
                    <IconUsers className="h-6 w-6" />
                  </span>
                  <p className="mt-3 font-semibold text-anthracite">Aucune pré-inscription</p>
                  <p className="mt-1 max-w-xs text-sm text-anthracite/55">
                    Les demandes du formulaire du site apparaîtront ici.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-anthracite/5">
                  {preinscriptions.map((p) => {
                    const busy = busyKey === `pre-${p.id}`;
                    const style = STATUT_PRE[p.statut] ?? STATUT_PRE.nouveau;
                    return (
                      <li key={p.id} className="flex flex-col gap-3 px-4 py-4 transition hover:bg-creme/40 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <div className="flex min-w-0 items-start gap-3">
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${toneFor(p.id + 2)}`}
                            aria-hidden="true"
                          >
                            {initials(p.commerce)}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="break-words font-semibold text-anthracite">{p.commerce}</p>
                            <p className="break-words text-xs text-anthracite/65">
                              {p.metier} · {p.ville} · {phoneFr(p.telephone)}
                            </p>
                            <p className="mt-0.5 text-[11px] text-anthracite/60">
                              Reçue le {dateFr(p.created_at, true)}
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:pl-0">
                          <span
                            className={`hidden rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 sm:inline ${style.className}`}
                          >
                            {style.label}
                          </span>
                          <label className="sr-only" htmlFor={`pre-${p.id}`}>Statut de {p.commerce}</label>
                          <div className="relative inline-flex items-center">
                            <select
                              id={`pre-${p.id}`}
                              value={p.statut}
                              disabled={busyKey !== null}
                              onChange={(e) =>
                                action(`pre-${p.id}`, { action: "preinscription-statut", id: p.id, statut: e.target.value })
                              }
                              className="min-h-[38px] cursor-pointer appearance-none rounded-full border border-anthracite/10 bg-creme py-1.5 pl-3.5 pr-8 text-xs font-bold text-anthracite outline-none transition hover:border-vert/30 focus:border-vert focus:ring-4 focus:ring-vert/10 disabled:opacity-60"
                            >
                              {STATUTS.map((s) => (
                                <option key={s} value={s}>{STATUT_PRE[s].label}</option>
                              ))}
                            </select>
                            <span className="pointer-events-none absolute right-3 text-[10px] text-anthracite/45">
                              {busy ? <span className="spinner h-3 w-3" aria-hidden="true" /> : "▾"}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}

          {tab === "paiements" && (
            <section
              role="tabpanel"
              aria-label="Paiements"
              className="animate-fade-up overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-anthracite/5 px-4 py-4 sm:px-5">
                <div>
                  <h2 className="font-bold text-anthracite">Paiements en attente</h2>
                  <p className="text-xs text-anthracite/55">Vérifiez la réception Wave / Orange Money avant de confirmer.</p>
                </div>
                <span className="rounded-full bg-or/25 px-2.5 py-1 text-[11px] font-bold text-anthracite">
                  {pendingPayments.length} en attente
                </span>
              </div>

              {pendingPayments.length === 0 ? (
                <div className="flex flex-col items-center px-6 py-14 text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-creme text-anthracite/40">
                    <IconCoins className="h-6 w-6" />
                  </span>
                  <p className="mt-3 font-semibold text-anthracite">Aucun paiement en attente</p>
                  <p className="mt-1 max-w-xs text-sm text-anthracite/55">
                    Les paiements initiés par les commerces apparaîtront ici.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-anthracite/5">
                  {pendingPayments.map((p) => {
                    const busy = busyKey === `pay-${p.id}`;
                    return (
                      <li key={p.id} className="flex flex-col gap-3 px-4 py-4 transition hover:bg-creme/40 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <div className="min-w-0 flex-1">
                          <p className="break-words font-semibold text-anthracite">{p.merchant_nom}</p>
                          <p className="break-words text-xs text-anthracite/65">
                            {p.fournisseur === "wave" ? "Wave" : "Orange Money"} · {p.reference} · {dateFr(p.created_at, true)}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                          <span className="break-words text-sm font-bold tabular-nums text-anthracite">
                            {fcfa(p.montant_fcfa)} · {PLAN_LABELS[p.plan] ?? p.plan}
                          </span>
                          <button
                            type="button"
                            disabled={busyKey !== null}
                            onClick={() => action(`pay-${p.id}`, { action: "payment-confirm", id: p.id })}
                            className="inline-flex items-center gap-1.5 rounded-full bg-vert px-3 py-1.5 text-xs font-bold text-creme transition hover:bg-vert-fonce disabled:opacity-60"
                          >
                            {busy && <span className="spinner h-3 w-3" aria-hidden="true" />}
                            Confirmer
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}

          {tab === "messages" && (
            <section
              role="tabpanel"
              aria-label="Messages"
              className="animate-fade-up overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-anthracite/5 px-4 py-4 sm:px-5">
                <div>
                  <h2 className="font-bold text-anthracite">Derniers messages</h2>
                  <p className="text-xs text-anthracite/55">40 derniers envois, tous commerces confondus</p>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-bold">
                  <span className="rounded-full bg-vert/10 px-2.5 py-1 text-vert">{stats.envoyes} envoyés</span>
                  {stats.echecs > 0 && (
                    <span className="rounded-full bg-red-50 px-2.5 py-1 text-red-600">{stats.echecs} échecs</span>
                  )}
                </div>
              </div>

              {messages.length === 0 ? (
                <div className="flex flex-col items-center px-6 py-14 text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-creme text-anthracite/40">
                    <IconReceipt className="h-6 w-6" />
                  </span>
                  <p className="mt-3 font-semibold text-anthracite">Aucun message</p>
                  <p className="mt-1 max-w-xs text-sm text-anthracite/55">
                    Les messages WhatsApp envoyés par les commerces s’afficheront ici.
                  </p>
                </div>
              ) : (
                <ul className="scrollbar-thin max-h-[560px] divide-y divide-anthracite/5 overflow-y-auto">
                  {messages.map((m) => (
                    <li key={m.id} className="flex items-start justify-between gap-3 px-4 py-3.5 text-sm transition hover:bg-creme/40 sm:px-5">
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-[13px] leading-relaxed text-anthracite/85">{m.contenu}</p>
                        <p className="mt-1 break-words text-[11px] text-anthracite/60">
                          {phoneFr(m.telephone)} · <span className="font-medium">{m.modele}</span> · {dateFr(m.envoye_le, true)}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                          m.statut === "envoye"
                            ? "bg-vert/10 text-vert"
                            : m.statut === "echec"
                              ? "bg-red-50 text-red-600"
                              : "bg-anthracite/5 text-anthracite/55"
                        }`}
                      >
                        {m.statut}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      </main>

      {/* Notification */}
      {(feedback || error) && (
        <div
          className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center sm:inset-x-auto sm:bottom-6 sm:right-6 sm:justify-end"
          aria-live="polite"
        >
          <div
            role={error ? "alert" : "status"}
            className={`animate-toast pointer-events-auto flex max-w-[min(28rem,calc(100vw-2rem))] items-start gap-3 rounded-2xl px-4 py-3 text-sm font-semibold shadow-2xl ring-1 ${
              error
                ? "bg-white text-red-700 ring-red-200"
                : "bg-vert text-creme ring-vert/40"
            }`}
          >
            <span
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                error ? "bg-red-100 text-red-600" : "bg-or text-anthracite"
              }`}
              aria-hidden="true"
            >
              {error ? "!" : <IconCheck className="h-3 w-3" strokeWidth={3} />}
            </span>
            <p className="leading-snug">{error || feedback}</p>
          </div>
        </div>
      )}
    </div>
  );
}
