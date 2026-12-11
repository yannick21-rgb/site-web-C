export const site = {
  name: "CAPIE GROUP",
  legalName: "CAPIE GROUP « SOVECOM »",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.capiegroup.com",
  description:
    "Achat et réservation d'ordinateurs portables à Cotonou (Bénin) : gaming, bureautique, création, développement. Specs vérifiées, réservation gratuite 48h, paiement en boutique.",
  keywords: [
    "ordinateur Cotonou",
    "PC portable Bénin",
    "acheter PC Cotonou",
    "réserver ordinateur Bénin",
    "PC gaming Cotonou",
    "ordinateur bureautique Bénin",
    "CAPIE GROUP",
    "SOVECOM",
    "vente informatique Cotonou",
  ],
  phones: ["+229 01 60 62 61 30", "+229 01 66 04 14 02"],
  address: {
    street: "Carrefour Dedokpo, en face du Terrain Soweto, Bureau « Blanc Vert »",
    city: "Cotonou",
    country: "BJ",
  },
} as const;
