import type {
  Category,
  ProductSpec,
  ServiceStatus,
  ServiceType,
  Universe,
} from "@/lib/types";

export function formatPrice(fcfa: number): string {
  return new Intl.NumberFormat("fr-FR").format(fcfa);
}

export const UNIVERSE_LABELS: Record<Universe, string> = {
  INFORMATIQUE: "Informatique",
  ELECTROMENAGER: "Électroménager",
};

export const CATEGORY_LABELS: Record<Category, string> = {
  GAMING: "Gaming",
  BUREAUTIQUE: "Bureautique",
  CREATION: "Création",
  DEVELOPPEMENT: "Développement",
  CLIMATISATION: "Climatisation",
  REFRIGERATION: "Réfrigération",
  TV_AUDIO: "TV & Audio",
  LAVAGE: "Lavage",
  CUISINE: "Cuisine",
  PETIT_ELECTROMENAGER: "Petit électroménager",
};

export const CATEGORY_LABELS_UPPER: Record<Category, string> = {
  GAMING: "GAMING",
  BUREAUTIQUE: "BUREAUTIQUE",
  CREATION: "CRÉATION",
  DEVELOPPEMENT: "DÉVELOPPEMENT",
  CLIMATISATION: "CLIMATISATION",
  REFRIGERATION: "RÉFRIGÉRATION",
  TV_AUDIO: "TV & AUDIO",
  LAVAGE: "LAVAGE",
  CUISINE: "CUISINE",
  PETIT_ELECTROMENAGER: "PETIT ÉLECTROMÉNAGER",
};

export const SERVICE_TYPE_LABELS: Record<ServiceType, string> = {
  FROID_CLIM: "Froid & Climatisation",
  ELECTRICITE: "Électricité",
  BATIMENT: "Bâtiment & Travaux",
  INFORMATIQUE: "Maintenance & Installation PC",
  AUTRE: "Autre demande",
};

export const SERVICE_STATUS_LABELS: Record<ServiceStatus, string> = {
  NOUVEAU: "Nouveau",
  EN_COURS: "En cours",
  DEVIS_ENVOYE: "Devis envoyé",
  PLANIFIE: "Planifié",
  TERMINE: "Terminé",
  ANNULE: "Annulé",
};

export function categoryLabel(category: string): string {
  return CATEGORY_LABELS[category as Category] ?? category;
}

export function categoryLabelUpper(category: string): string {
  return CATEGORY_LABELS_UPPER[category as Category] ?? category.toUpperCase();
}

export function universeLabel(universe: string): string {
  return UNIVERSE_LABELS[universe as Universe] ?? "Informatique";
}

export function serviceTypeLabel(type: string): string {
  return SERVICE_TYPE_LABELS[type as ServiceType] ?? type;
}

export function serviceStatusLabel(status: string): string {
  return SERVICE_STATUS_LABELS[status as ServiceStatus] ?? status;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function splitImages(raw: string): string[] {
  if (!raw) return [];
  return raw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function joinImages(images: string[]): string {
  return images.filter((i) => i.trim()).join("\n");
}

export function parseSpecsJson(raw: string | null | undefined): ProductSpec[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is ProductSpec =>
          Boolean(item) &&
          typeof item.label === "string" &&
          typeof item.value === "string" &&
          item.label.trim().length > 0 &&
          item.value.trim().length > 0,
      )
      .map((item) => ({ label: item.label.trim(), value: item.value.trim() }));
  } catch {
    return [];
  }
}

export function stringifySpecsJson(specs: ProductSpec[]): string {
  const clean = specs
    .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
    .filter((s) => s.label.length > 0 && s.value.length > 0);
  return clean.length > 0 ? JSON.stringify(clean) : "";
}

/** Retourne 3 à 4 caractéristiques courtes pour les cartes et aperçus. */
export function productHighlights(product: {
  universe?: string;
  cpu: string;
  ram: string;
  storage: string;
  screen: string;
  specsJson?: string;
}): string[] {
  if (product.universe === "ELECTROMENAGER") {
    const custom = parseSpecsJson(product.specsJson);
    if (custom.length > 0) {
      return custom.slice(0, 3).map((s) => s.value);
    }
  }
  return [product.cpu, product.ram, product.storage, product.screen].filter((v) => v && v.trim());
}

export function stockLabel(stock: number): string {
  if (stock <= 0) return "Rupture";
  if (stock <= 2) return `${stock} en stock`;
  return `${stock} en stock`;
}

/** Marque déduite du nom du produit (premier mot). */
export function brandOf(name: string): string {
  return name.trim().split(/\s+/)[0] ?? "";
}

/** Prix d'origine avant remise, ou null si pas de remise active. */
export function originalPrice(price: number, discount: number | null | undefined): number | null {
  const d = discount ?? 0;
  if (d <= 0 || d >= 100) return null;
  return Math.round(price / (1 - d / 100));
}
