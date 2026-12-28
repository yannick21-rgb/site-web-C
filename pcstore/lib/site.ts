const resolvedSiteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "https://www.capiegroup.com")
).replace(/\/+$/, "");

export const site = {
  name: "CAPIE GROUP",
  legalName: "CAPIE GROUP « SOVECOM »",
  url: resolvedSiteUrl,
  description:
    "Achat d'ordinateurs portables à Cotonou (Bénin) : gaming, bureautique, création et développement. Specs vérifiées, prix en FCFA, paiement en boutique.",
  keywords: [
    "ordinateur Cotonou",
    "PC portable Bénin",
    "acheter PC Cotonou",
    "ordinateur pas cher Cotonou",
    "matériel informatique Cotonou",
    "PC gaming Cotonou",
    "ordinateur bureautique Bénin",
    "CAPIE GROUP",
    "SOVECOM",
    "vente informatique Cotonou",
  ],
  phones: ["+229 01 60 62 61 30", "+229 01 66 04 14 02"],
  whatsapp: "2290160626130",
  email: "contact@capiegroup.com",
  address: {
    street: "Carrefour Dedokpo, en face du Terrain Soweto, Bureau « Blanc Vert »",
    city: "Cotonou",
    country: "BJ",
  },
  boutique: {
    street: "Carrefour Segbeya, boutique Blanc Vert, à côté de Canal Plus",
    city: "Cotonou",
    country: "BJ",
  },
  legal: {
    rccm: process.env.NEXT_PUBLIC_COMPANY_RCCM?.trim() || "",
    ifu: process.env.NEXT_PUBLIC_COMPANY_IFU?.trim() || "",
    director: process.env.NEXT_PUBLIC_COMPANY_DIRECTOR?.trim() || "Direction générale CAPIE GROUP",
    hostName: process.env.NEXT_PUBLIC_HOST_NAME?.trim() || "Vercel Inc.",
    hostAddress:
      process.env.NEXT_PUBLIC_HOST_ADDRESS?.trim() ||
      "440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (vercel.com)",
  },
  openingHours: process.env.NEXT_PUBLIC_OPENING_HOURS?.trim() || "",
} as const;

/** Lien WhatsApp (wa.me) avec message pré-rempli. */
export function waLink(message: string): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}