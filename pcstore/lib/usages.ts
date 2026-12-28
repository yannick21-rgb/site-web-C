import type { Category } from "@/lib/types";

export type PcUsage = {
  /** Identifiant d'URL (ex. /catalogue?usage=etudes) */
  slug: string;
  label: string;
  /** Courte accroche pour l'assistant */
  hint: string;
  /** Description pour les cartes de l'accueil */
  description: string;
  /** Catégorie du catalogue vers laquelle orienter */
  category: Category;
  /** Conseils affichés par l'assistant */
  advice: string;
  /** Affiché dans le bloc « Trouver selon ton usage » de l'accueil */
  featured?: boolean;
};

export const PC_USAGES: PcUsage[] = [
  {
    slug: "etudes",
    label: "Études & cours",
    hint: "Devoirs, recherche, visio",
    description: "Un PC fiable et léger pour les cours, les devoirs et les recherches.",
    category: "BUREAUTIQUE",
    featured: true,
    advice:
      "Pour les études : privilégie la légèreté, une bonne autonomie, 8 à 16 Go de RAM et un SSD pour ouvrir vite les documents. Un écran 14 ou 15 pouces Full HD suffit.",
  },
  {
    slug: "bureautique",
    label: "Bureautique & télétravail",
    hint: "Word, Excel, visio, navigation",
    description: "Documents, tableurs et visioconférence sans ralentir au quotidien.",
    category: "BUREAUTIQUE",
    featured: true,
    advice:
      "Pour la bureautique et le télétravail : 8 à 16 Go de RAM, un SSD et un écran confortable priment sur la carte graphique. Vérifie la webcam et le clavier si tu fais beaucoup de visio.",
  },
  {
    slug: "gaming",
    label: "Gaming",
    hint: "Jouer en Full HD ou au-delà",
    description: "Jouer confortablement en Full HD, voire au-delà selon la carte graphique.",
    category: "GAMING",
    featured: true,
    advice:
      "Pour le gaming : privilégie un GPU récent, 16 Go de RAM et un SSD NVMe. Le modèle exact dépend du budget et des jeux visés.",
  },
  {
    slug: "developpement",
    label: "Développement & code",
    hint: "IDE, conteneurs, multitâche",
    description: "Compiler, lancer des conteneurs et garder plusieurs fenêtres ouvertes.",
    category: "DEVELOPPEMENT",
    featured: true,
    advice:
      "Pour le développement : 16 Go de RAM, un SSD rapide et un CPU multi-cœurs sont les priorités. Un écran lisible aide quand on passe la journée dans l'IDE.",
  },
  {
    slug: "design-photo",
    label: "Design & photo",
    hint: "Photoshop, Illustrator, retouche",
    description: "Retouche photo, maquettes et création graphique sur un bon écran.",
    category: "CREATION",
    featured: true,
    advice:
      "Pour le design et la photo : vise un bon écran (Full HD ou 2K, dalle de qualité), 16 Go de RAM et un CPU multicœur. Une carte graphique dédiée aide sur les gros fichiers et la 3D.",
  },
  {
    slug: "video-streaming",
    label: "Montage vidéo & streaming",
    hint: "Premiere, DaVinci, OBS",
    description: "Monter, encoder et diffuser en direct sans attendre.",
    category: "CREATION",
    featured: true,
    advice:
      "Pour la vidéo et le streaming : CPU multicœur, 16 à 32 Go de RAM, SSD rapide et GPU dédié pour l'encodage et les effets.",
  },
  {
    slug: "3d-cao",
    label: "3D, CAO & architecture",
    hint: "Blender, AutoCAD, Revit",
    description: "Modélisation, plans et rendus 3D avec une machine solide.",
    category: "CREATION",
    featured: true,
    advice:
      "Pour la 3D et la CAO : privilégie 16 à 32 Go de RAM, un CPU puissant, une carte graphique dédiée et un écran lisible. Les logiciels de CAO profitent aussi d'un grand nombre de cœurs.",
  },
  {
    slug: "data-ia",
    label: "Data & IA",
    hint: "Python, notebooks, modèles",
    description: "Calculs, notebooks et entraînements de modèles locaux.",
    category: "DEVELOPPEMENT",
    featured: true,
    advice:
      "Pour la data et l'IA : vise 16 à 32 Go de RAM, un CPU multicœur et si possible un GPU dédié pour l'entraînement local ou les modèles. Le stockage SSD rapide compte aussi.",
  },
  {
    slug: "comptabilite",
    label: "Comptabilité & gestion",
    hint: "Tableurs, facturation, logiciels de gestion",
    description: "Des machines stables pour la gestion, les tableaux et la facturation.",
    category: "BUREAUTIQUE",
    advice:
      "Pour la gestion et la comptabilité : privilégie la fiabilité, un clavier confortable, un SSD et un écran lisible. Un 15 pouces ou un écran externe aide sur les grands tableaux.",
  },
  {
    slug: "musique-mao",
    label: "Musique & MAO",
    hint: "DAW, VST, enregistrement, mixage",
    description: "Enregistrer, composer et mixer avec une machine réactive.",
    category: "CREATION",
    advice:
      "Pour la musique et la MAO : 16 Go de RAM minimum, un CPU multicœur, un SSD et assez de ports USB. Un écran confortable aide pour les playlists et les plugins.",
  },
  {
    slug: "multimedia",
    label: "Famille & multimédia",
    hint: "Films, visio, navigation",
    description: "Films, visio, navigation et usage familial sans se ruiner.",
    category: "BUREAUTIQUE",
    advice:
      "Pour un usage familial et multimédia : 8 Go de RAM minimum, un SSD et un écran Full HD suffisent souvent. La portabilité et la fiabilité comptent plus que la puissance brute.",
  },
  {
    slug: "mobilite",
    label: "Déplacements fréquents",
    hint: "Léger, autonome, transportable",
    description: "Un PC léger et autonome à emporter partout.",
    category: "BUREAUTIQUE",
    advice:
      "Pour les déplacements : privilégie moins de 1,8 kg, une autonomie confortable, un 13 ou 14 pouces et un SSD. Un chargeur compact et un bon clavier font la différence.",
  },
];

/** Alias pour les anciens liens (catégories du catalogue). */
const CATEGORY_ALIASES: Record<string, Category> = {
  gaming: "GAMING",
  bureautique: "BUREAUTIQUE",
  creation: "CREATION",
  developpement: "DEVELOPPEMENT",
};

export function findUsage(slug?: string | null): PcUsage | undefined {
  if (!slug) return undefined;
  return PC_USAGES.find((u) => u.slug === slug);
}

export function usageToCategory(slug?: string | null): Category | null {
  if (!slug) return null;
  return findUsage(slug)?.category ?? CATEGORY_ALIASES[slug] ?? null;
}
