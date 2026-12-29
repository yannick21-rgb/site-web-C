export type Universe = "INFORMATIQUE" | "ELECTROMENAGER";

export type PcCategory = "GAMING" | "BUREAUTIQUE" | "CREATION" | "DEVELOPPEMENT";
export type ApplianceCategory =
  | "CLIMATISATION"
  | "REFRIGERATION"
  | "TV_AUDIO"
  | "LAVAGE"
  | "CUISINE"
  | "PETIT_ELECTROMENAGER";

export type Category = PcCategory | ApplianceCategory;

export type ProductSpec = { label: string; value: string };

export type ReservationStatus = "EN_ATTENTE" | "CONFIRMEE" | "REFUSEE";
export type Role = "ADMIN" | "GERANT" | "EMPLOYE";
export type StockMovementType = "ENTREE" | "SORTIE" | "AJUSTEMENT";
export type StockMovementReason =
  | "RECEPTION"
  | "VENTE"
  | "RETOUR"
  | "PERTE"
  | "AJUSTEMENT"
  | "INVENTAIRE"
  | "ANNULATION"
  | "AUTRE";

export type ServiceType =
  | "FROID_CLIM"
  | "ELECTRICITE"
  | "BATIMENT"
  | "INFORMATIQUE"
  | "AUTRE";

export type ServiceUrgency = "NORMALE" | "URGENTE";

export type ServiceStatus =
  | "NOUVEAU"
  | "EN_COURS"
  | "DEVIS_ENVOYE"
  | "PLANIFIE"
  | "TERMINE"
  | "ANNULE";

export const UNIVERSES: Universe[] = ["INFORMATIQUE", "ELECTROMENAGER"];

export const PC_CATEGORIES: PcCategory[] = [
  "GAMING",
  "BUREAUTIQUE",
  "CREATION",
  "DEVELOPPEMENT",
];

export const APPLIANCE_CATEGORIES: ApplianceCategory[] = [
  "CLIMATISATION",
  "REFRIGERATION",
  "TV_AUDIO",
  "LAVAGE",
  "CUISINE",
  "PETIT_ELECTROMENAGER",
];

export const CATEGORIES: Category[] = [...PC_CATEGORIES, ...APPLIANCE_CATEGORIES];

export const RESERVATION_STATUSES: ReservationStatus[] = ["EN_ATTENTE", "CONFIRMEE", "REFUSEE"];
export const ROLES: Role[] = ["ADMIN", "GERANT", "EMPLOYE"];
export const MOVEMENT_TYPES: StockMovementType[] = ["ENTREE", "SORTIE", "AJUSTEMENT"];
export const MOVEMENT_REASONS: StockMovementReason[] = [
  "RECEPTION",
  "VENTE",
  "RETOUR",
  "PERTE",
  "AJUSTEMENT",
  "INVENTAIRE",
  "ANNULATION",
  "AUTRE",
];

export const SERVICE_TYPES: ServiceType[] = [
  "FROID_CLIM",
  "ELECTRICITE",
  "BATIMENT",
  "INFORMATIQUE",
  "AUTRE",
];

export const SERVICE_URGENCIES: ServiceUrgency[] = ["NORMALE", "URGENTE"];

export const SERVICE_STATUSES: ServiceStatus[] = [
  "NOUVEAU",
  "EN_COURS",
  "DEVIS_ENVOYE",
  "PLANIFIE",
  "TERMINE",
  "ANNULE",
];

export const MOVEMENT_REASON_LABELS: Record<StockMovementReason, string> = {
  RECEPTION: "Réception",
  VENTE: "Vente",
  RETOUR: "Retour client",
  PERTE: "Casse / perte",
  AJUSTEMENT: "Ajustement",
  INVENTAIRE: "Inventaire",
  ANNULATION: "Annulation",
  AUTRE: "Autre",
};

export function movementReasonLabel(reason: string): string {
  return MOVEMENT_REASON_LABELS[reason as StockMovementReason] ?? reason;
}

export function universeForCategory(category: string): Universe {
  return (APPLIANCE_CATEGORIES as string[]).includes(category)
    ? "ELECTROMENAGER"
    : "INFORMATIQUE";
}
