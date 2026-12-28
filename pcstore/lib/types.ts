export type Category = "GAMING" | "BUREAUTIQUE" | "CREATION" | "DEVELOPPEMENT";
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

export const CATEGORIES: Category[] = ["GAMING", "BUREAUTIQUE", "CREATION", "DEVELOPPEMENT"];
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
