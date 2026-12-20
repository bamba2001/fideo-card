import type { ProgramType } from "./loyalty";

export type ProgramTemplate = {
  type: ProgramType;
  params: { tampons?: number; trancheFcfa?: number; pointsParTranche?: number; plafondJour?: number };
  couleurPrimaire: string;
  couleurSecondaire: string;
  rewards: { seuil: number; libelle: string; type: "final" | "intermediaire" }[];
};

/** Modèles prêts par métier (section 18 du cahier des charges). */
export function templateForMetier(metier: string): ProgramTemplate {
  const m = metier.toLowerCase();
  if (m.includes("restaurant") || m.includes("fast")) {
    return {
      type: "stamps",
      params: { tampons: 8, plafondJour: 2 },
      couleurPrimaire: "#0F5B3A",
      couleurSecondaire: "#F2B632",
      rewards: [
        { seuil: 4, libelle: "Boisson offerte", type: "intermediaire" },
        { seuil: 8, libelle: "Dessert offert", type: "final" },
      ],
    };
  }
  if (m.includes("pâtisserie") || m.includes("patisserie") || m.includes("boulangerie")) {
    return {
      type: "points",
      params: { trancheFcfa: 100, pointsParTranche: 1 },
      couleurPrimaire: "#8A4B2A",
      couleurSecondaire: "#F2B632",
      rewards: [
        { seuil: 100, libelle: "Réduction de 1 000 FCFA", type: "intermediaire" },
        { seuil: 300, libelle: "Gâteau individuel offert", type: "final" },
      ],
    };
  }
  if (m.includes("boutique") || m.includes("maroquinerie") || m.includes("mode")) {
    return {
      type: "points",
      params: { trancheFcfa: 500, pointsParTranche: 1 },
      couleurPrimaire: "#1E2A26",
      couleurSecondaire: "#F2B632",
      rewards: [
        { seuil: 100, libelle: "Petit accessoire offert", type: "intermediaire" },
        { seuil: 500, libelle: "Bon d'achat de 5 000 FCFA", type: "final" },
      ],
    };
  }
  if (m.includes("institut") || m.includes("beauté") || m.includes("beaute")) {
    return {
      type: "stamps",
      params: { tampons: 6, plafondJour: 2 },
      couleurPrimaire: "#7A3E65",
      couleurSecondaire: "#F2B632",
      rewards: [
        { seuil: 3, libelle: "Soin des mains offert", type: "intermediaire" },
        { seuil: 6, libelle: "Un soin offert", type: "final" },
      ],
    };
  }
  if (m.includes("car-wash") || m.includes("carwash") || m.includes("pressing")) {
    return {
      type: "stamps",
      params: { tampons: 8, plafondJour: 2 },
      couleurPrimaire: "#0F5B3A",
      couleurSecondaire: "#F2B632",
      rewards: [
        { seuil: 4, libelle: "Lavage extérieur offert", type: "intermediaire" },
        { seuil: 8, libelle: "Un lavage complet offert", type: "final" },
      ],
    };
  }
  if (m.includes("sport")) {
    return {
      type: "stamps",
      params: { tampons: 12, plafondJour: 1 },
      couleurPrimaire: "#1E2A26",
      couleurSecondaire: "#F2B632",
      rewards: [{ seuil: 12, libelle: "Un mois offert", type: "final" }],
    };
  }
  // Barbier / coiffure et par défaut
  return {
    type: "stamps",
    params: { tampons: 10, plafondJour: 2 },
    couleurPrimaire: "#0F5B3A",
    couleurSecondaire: "#F2B632",
    rewards: [
      { seuil: 5, libelle: "Soin ou barbe offerte", type: "intermediaire" },
      { seuil: 10, libelle: "La 11e coiffure offerte", type: "final" },
    ],
  };
}

export const METIERS = [
  "Coiffure / Barbier",
  "Restaurant / Fast-food",
  "Pâtisserie / Boulangerie",
  "Boutique / Maroquinerie",
  "Institut de beauté",
  "Car-wash / Pressing",
  "Salle de sport",
  "Autre",
];

/** Calendrier culturel : modèles de campagnes prêts à envoyer. */
export const CULTURAL_CALENDAR = [
  {
    id: "tabaski",
    nom: "Tabaski",
    emoji: "🐏",
    message:
      "Bonne fête de la Tabaski ! Chez {commerce}, profitez de {offre} jusqu'à dimanche. À très vite, {prenom} !",
    offre: "-10 % sur votre prochaine visite",
  },
  {
    id: "korite",
    nom: "Korité",
    emoji: "🌙",
    message:
      "Joyeuse Korité {prenom} ! Pour la fête, {commerce} vous offre {offre}. Présentez votre carte, c'est tout.",
    offre: "un cadeau surprise dès 2 passages",
  },
  {
    id: "magal",
    nom: "Magal",
    emoji: "🕌",
    message:
      "{prenom}, le Magal approche ! {commerce} vous attend avec {offre} pendant toute la semaine.",
    offre: "-15 % sur votre prochaine visite",
  },
  {
    id: "gamou",
    nom: "Gamou",
    emoji: "✨",
    message:
      "Gamou béni {prenom} ! {commerce} vous réserve {offre} pour l'occasion.",
    offre: "un tampon bonus",
  },
  {
    id: "rentree",
    nom: "Rentrée scolaire",
    emoji: "🎒",
    message:
      "C'est la rentrée {prenom} ! {commerce} vous propose {offre} pour bien commencer.",
    offre: "-10 % pour toute la famille",
  },
  {
    id: "fetes",
    nom: "Fêtes de fin d'année",
    emoji: "🎉",
    message:
      "Toute l'équipe de {commerce} vous souhaite de belles fêtes ! Pour vous remercier, {prenom} : {offre}.",
    offre: "un tampon double",
  },
  {
    id: "saintvalentin",
    nom: "Saint-Valentin",
    emoji: "❤️",
    message:
      "Pour la Saint-Valentin, {commerce} gâte ses clients : {offre}. Merci {prenom} !",
    offre: "une attention spéciale",
  },
  {
    id: "meres",
    nom: "Fête des mères",
    emoji: "💐",
    message:
      "Joyeuse fête des mères ! {commerce} offre {offre} à toutes les mamans cette semaine.",
    offre: "un cadeau pour chaque maman",
  },
];

export const SEGMENTS = {
  tous: "Tous les clients",
  vip: "VIP (Or et Argent)",
  nouveaux: "Nouveaux clients",
  risque: "Clients à risque (inactifs)",
  proches: "Proches d'une récompense",
  anniversaire: "Anniversaires du mois",
} as const;

export type SegmentKey = keyof typeof SEGMENTS;
