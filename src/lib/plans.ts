export type PlanKey = "gratuit" | "starter" | "pro";

export type PlanDef = {
  nom: string;
  prix: number;
  limiteClients: number;
  campagnes: boolean;
  relances: boolean;
  roue: boolean;
  multiBoutiques: boolean;
  employes: boolean;
  exportCsv: boolean;
  resume: string;
};

export const PLANS: Record<PlanKey, PlanDef> = {
  gratuit: {
    nom: "Gratuit",
    prix: 0,
    limiteClients: 50,
    campagnes: false,
    relances: false,
    roue: false,
    multiBoutiques: false,
    employes: false,
    exportCsv: false,
    resume: "1 carte à tampons · 50 clients · kit QR à imprimer",
  },
  starter: {
    nom: "Starter",
    prix: 5000,
    limiteClients: Infinity,
    campagnes: true,
    relances: false,
    roue: true,
    multiBoutiques: false,
    employes: false,
    exportCsv: true,
    resume: "Clients illimités · messages WhatsApp automatiques · tableau de bord",
  },
  pro: {
    nom: "Pro",
    prix: 12000,
    limiteClients: Infinity,
    campagnes: true,
    relances: true,
    roue: true,
    multiBoutiques: true,
    employes: true,
    exportCsv: true,
    resume: "Relances · segments · roue et avis Google · multi-boutiques",
  },
};

export function planOf(key: string): PlanDef {
  return PLANS[key as PlanKey] ?? PLANS.gratuit;
}

export function planKeyOf(key: string): PlanKey {
  return key === "starter" || key === "pro" ? key : "gratuit";
}
