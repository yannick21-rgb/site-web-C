import type { Category, ProductSpec, Universe } from "./types";

export const LEGACY_DEMO_PRODUCT_NAMES = [
  "Studio Pro X",
  "Aster RX-15",
  "Nova Slim 14",
  "Dev Edge 13",
  "Eco Lite 15",
  "Pixel Grid 16",
] as const;

export type SeedProduct = {
  name: string;
  universe: Universe;
  category: Category;
  shortDescription: string;
  price: number;
  discount: number;
  stock: number;
  stockMin: number;
  cpu?: string;
  gpu?: string;
  ram?: string;
  storage?: string;
  screen?: string;
  connectivity?: string;
  battery?: string;
  weight?: string;
  specs?: ProductSpec[];
  images: string[];
};

const IMG_SILVER = "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&q=60";
const IMG_DESK = "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&q=60";
const IMG_DARK = "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=800&q=60";

/**
 * Catalogue initial de 9 PC portables neufs réels (spécifications constructeur vérifiées,
 * tarifs indicatifs du marché neuf à Cotonou en FCFA).
 */
export const REAL_CATALOG_PRODUCTS: SeedProduct[] = [
  {
    name: "HP 250 G9",
    universe: "INFORMATIQUE",
    category: "BUREAUTIQUE",
    shortDescription:
      "PC portable 15,6 pouces neuf, fiable et accessible pour les cours, la suite Office, la navigation web et la gestion quotidienne. Clavier complet avec pavé numérique et port Ethernet intégré.",
    price: 255_000,
    discount: 0,
    stock: 6,
    stockMin: 2,
    cpu: "Intel Core i3-1215U",
    gpu: "Intel UHD Graphics",
    ram: "8 Go DDR4",
    storage: "256 Go SSD NVMe",
    screen: '15.6" FHD antireflet',
    connectivity: "1x USB-C, 2x USB-A, HDMI 1.4b, RJ45",
    battery: "41 Wh",
    weight: "1.74 kg",
    images: [IMG_DESK, IMG_SILVER],
  },
  {
    name: "Lenovo IdeaPad Slim 3 15",
    universe: "INFORMATIQUE",
    category: "BUREAUTIQUE",
    shortDescription:
      "Fin, léger et réactif grâce à son Ryzen 5, sa mémoire LPDDR5 et son SSD 512 Go. Parfait pour les études, le télétravail et le multitâche bureautique sans ralentissement.",
    price: 295_000,
    discount: 6,
    stock: 5,
    stockMin: 2,
    cpu: "AMD Ryzen 5 7520U",
    gpu: "AMD Radeon 610M",
    ram: "8 Go LPDDR5",
    storage: "512 Go SSD NVMe",
    screen: '15.6" FHD antireflet',
    connectivity: "1x USB-C, 2x USB-A, HDMI 1.4, lecteur SD",
    battery: "47 Wh",
    weight: "1.62 kg",
    images: [IMG_SILVER, IMG_DESK],
  },
  {
    name: "Dell Inspiron 14 5440",
    universe: "INFORMATIQUE",
    category: "BUREAUTIQUE",
    shortDescription:
      "Format compact 14 pouces au ratio 16:10 très confortable pour lire et travailler. Avec 16 Go de RAM DDR5 et un processeur Intel Core 5, il reste fluide sur plusieurs années.",
    price: 435_000,
    discount: 0,
    stock: 4,
    stockMin: 2,
    cpu: "Intel Core 5 120U",
    gpu: "Intel Graphics",
    ram: "16 Go DDR5",
    storage: "512 Go SSD NVMe",
    screen: '14" FHD+ IPS 16:10',
    connectivity: "1x USB-C, 2x USB-A, HDMI 1.4, lecteur SD",
    battery: "54 Wh",
    weight: "1.56 kg",
    images: [IMG_SILVER, IMG_DARK],
  },
  {
    name: "Lenovo ThinkPad E14 Gen 5",
    universe: "INFORMATIQUE",
    category: "DEVELOPPEMENT",
    shortDescription:
      "La référence professionnelle pour coder et travailler au quotidien : clavier ThinkPad ultra-confortable, châssis robuste, Thunderbolt 4, 16 Go de RAM et écran IPS 16:10 net.",
    price: 495_000,
    discount: 0,
    stock: 4,
    stockMin: 2,
    cpu: "Intel Core i5-1335U",
    gpu: "Intel Iris Xe",
    ram: "16 Go DDR4",
    storage: "512 Go SSD NVMe",
    screen: '14" WUXGA IPS 16:10',
    connectivity: "Thunderbolt 4, USB-C, 2x USB-A, HDMI 2.1, RJ45",
    battery: "47 Wh",
    weight: "1.41 kg",
    images: [IMG_DARK, IMG_DESK],
  },
  {
    name: "HP ProBook 450 G10",
    universe: "INFORMATIQUE",
    category: "DEVELOPPEMENT",
    shortDescription:
      "Conçu pour les professionnels, développeurs et entreprises : Intel Core i7 de 13e génération, 16 Go de RAM évolutifs, grand écran 15,6 pouces IPS et connectique complète avec RJ45.",
    price: 565_000,
    discount: 5,
    stock: 3,
    stockMin: 2,
    cpu: "Intel Core i7-1355U",
    gpu: "Intel Iris Xe",
    ram: "16 Go DDR4",
    storage: "512 Go SSD NVMe",
    screen: '15.6" FHD IPS antireflet',
    connectivity: "2x USB-C, 2x USB-A, HDMI 2.1, RJ45",
    battery: "51 Wh",
    weight: "1.79 kg",
    images: [IMG_DESK, IMG_SILVER],
  },
  {
    name: "HP Victus 15 RTX 4050",
    universe: "INFORMATIQUE",
    category: "GAMING",
    shortDescription:
      "Un vrai PC gamer neuf avec carte graphique dédiée NVIDIA RTX 4050 6 Go et écran 144 Hz fluide. Solide en jeu Full HD, montage vidéo et logiciels 3D à budget maîtrisé.",
    price: 695_000,
    discount: 7,
    stock: 2,
    stockMin: 2,
    cpu: "Intel Core i5-13420H",
    gpu: "NVIDIA RTX 4050 6 Go",
    ram: "16 Go DDR4",
    storage: "512 Go SSD NVMe",
    screen: '15.6" FHD IPS 144Hz',
    connectivity: "1x USB-C, 2x USB-A, HDMI 2.1, RJ45",
    battery: "70 Wh",
    weight: "2.29 kg",
    images: [IMG_DARK, IMG_DESK],
  },
  {
    name: "Apple MacBook Air 13 M3",
    universe: "INFORMATIQUE",
    category: "CREATION",
    shortDescription:
      "Silencieux, ultra-léger (1,24 kg) et d'une autonomie remarquable jusqu'à 18 h. La puce Apple M3 avec 16 Go de mémoire unifiée excelle en design graphique, photo, code et montage léger.",
    price: 790_000,
    discount: 0,
    stock: 3,
    stockMin: 2,
    cpu: "Apple M3 (8 cœurs)",
    gpu: "GPU Apple 10 cœurs",
    ram: "16 Go unifiée",
    storage: "512 Go SSD",
    screen: '13.6" Liquid Retina',
    connectivity: "2x Thunderbolt / USB 4, MagSafe 3, Jack 3.5 mm",
    battery: "52.6 Wh (jusqu'à 18 h)",
    weight: "1.24 kg",
    images: [IMG_SILVER, IMG_DESK],
  },
  {
    name: "ASUS TUF Gaming A15 RTX 4060",
    universe: "INFORMATIQUE",
    category: "GAMING",
    shortDescription:
      "Puissance gaming et endurance : Ryzen 7, RTX 4060 8 Go plein wattage, 1 To SSD NVMe, écran 144 Hz 100 % sRGB et grosse batterie 90 Wh dans un châssis certifié robuste.",
    price: 895_000,
    discount: 0,
    stock: 2,
    stockMin: 2,
    cpu: "AMD Ryzen 7 7735HS",
    gpu: "NVIDIA RTX 4060 8 Go",
    ram: "16 Go DDR5",
    storage: "1 To SSD NVMe",
    screen: '15.6" FHD IPS 144Hz 100% sRGB',
    connectivity: "2x USB-C (USB4), 2x USB-A, HDMI 2.1, RJ45",
    battery: "90 Wh",
    weight: "2.20 kg",
    images: [IMG_DARK, IMG_SILVER],
  },
  {
    name: "Lenovo Legion Slim 5 16 RTX 4070",
    universe: "INFORMATIQUE",
    category: "CREATION",
    shortDescription:
      "Station de création et gaming haut de gamme : Ryzen 7 8845HS, RTX 4070 8 Go, 32 Go DDR5, 1 To SSD et superbe dalle 16 pouces WQXGA 165 Hz 100 % sRGB pour la 4K, la 3D et l'IA locale.",
    price: 1_150_000,
    discount: 0,
    stock: 2,
    stockMin: 1,
    cpu: "AMD Ryzen 7 8845HS",
    gpu: "NVIDIA RTX 4070 8 Go",
    ram: "32 Go DDR5",
    storage: "1 To SSD NVMe",
    screen: '16" WQXGA IPS 165Hz 100% sRGB',
    connectivity: "2x USB-C, 2x USB-A, HDMI 2.1, lecteur SD",
    battery: "80 Wh",
    weight: "2.30 kg",
    images: [IMG_DARK, IMG_DESK, IMG_SILVER],
  },
];

/**
 * Catalogue initial de 7 appareils électroménagers neufs populaires à Cotonou.
 * Photos boutique à téléverser depuis /admin/produits.
 */
export const APPLIANCE_CATALOG_PRODUCTS: SeedProduct[] = [
  {
    name: "Hisense Climatiseur Split Inverter 1.5 CV",
    universe: "ELECTROMENAGER",
    category: "CLIMATISATION",
    shortDescription:
      "Climatiseur split neuf 1,5 CV à technologie Inverter pour réduire la facture d'électricité. Refroidissement rapide, fonctionnement silencieux et pose possible par nos techniciens froid & clim à Cotonou.",
    price: 285_000,
    discount: 5,
    stock: 4,
    stockMin: 2,
    specs: [
      { label: "Puissance", value: "1.5 CV (12 000 BTU)" },
      { label: "Technologie", value: "Inverter économe" },
      { label: "Gaz réfrigérant", value: "R32 écologique" },
      { label: "Surface conseillée", value: "15 à 25 m²" },
      { label: "Alimentation", value: "220–240 V · 50 Hz" },
      { label: "Installation", value: "Pose par CAPIE GROUP (sur devis)" },
    ],
    images: [],
  },
  {
    name: "Nasco Réfrigérateur 2 Portes No Frost 260 L",
    universe: "ELECTROMENAGER",
    category: "REFRIGERATION",
    shortDescription:
      "Réfrigérateur combiné 2 portes neuf avec froid ventilé No Frost (sans givre) et congélateur supérieur spacieux. Faible consommation et parfait pour un foyer ou un bureau.",
    price: 265_000,
    discount: 0,
    stock: 3,
    stockMin: 1,
    specs: [
      { label: "Capacité totale", value: "260 Litres" },
      { label: "Froid", value: "No Frost (sans givre)" },
      { label: "Classe énergétique", value: "A+" },
      { label: "Finition", value: "Inox brossé" },
      { label: "Dimensions", value: "55 × 58 × 166 cm" },
      { label: "Niveau sonore", value: "41 dB" },
    ],
    images: [],
  },
  {
    name: "Hisense Smart TV 43\" Full HD VIDAA",
    universe: "ELECTROMENAGER",
    category: "TV_AUDIO",
    shortDescription:
      "Téléviseur connecté 43 pouces neuf avec interface VIDAA rapide (YouTube, Netflix, Prime Video), image nette Full HD et son Dolby Audio pour le salon ou la chambre.",
    price: 175_000,
    discount: 6,
    stock: 5,
    stockMin: 2,
    specs: [
      { label: "Diagonale", value: '43" (109 cm)' },
      { label: "Résolution", value: "Full HD (1920 × 1080)" },
      { label: "Smart TV", value: "VIDAA (YouTube, Netflix)" },
      { label: "Connectique", value: "2x HDMI, 2x USB, Wi-Fi, RJ45" },
      { label: "Audio", value: "Dolby Audio 2 × 7 W" },
      { label: "Fixation murale", value: "Compatible VESA" },
    ],
    images: [],
  },
  {
    name: "Samsung Smart TV 55\" Crystal UHD 4K",
    universe: "ELECTROMENAGER",
    category: "TV_AUDIO",
    shortDescription:
      "Grand écran 55 pouces 4K UHD neuf au design fin sans bordures. Couleurs précises Crystal 4K, HDR10+, Tizen Smart TV et 3 ports HDMI pour console et décodeur Canal+.",
    price: 395_000,
    discount: 0,
    stock: 2,
    stockMin: 1,
    specs: [
      { label: "Diagonale", value: '55" (139 cm)' },
      { label: "Résolution", value: "4K UHD (3840 × 2160) HDR10+" },
      { label: "Smart TV", value: "Tizen OS" },
      { label: "Connectique", value: "3x HDMI, 2x USB, Wi-Fi, Bluetooth" },
      { label: "Audio", value: "20 W Q-Symphony" },
    ],
    images: [],
  },
  {
    name: "Midea Machine à laver Frontale 7 kg",
    universe: "ELECTROMENAGER",
    category: "LAVAGE",
    shortDescription:
      "Lave-linge automatique frontal neuf de 7 kg avec essorage 1 200 tr/min et cycle express 15 minutes. Robuste, économe en eau et idéal pour une famille.",
    price: 225_000,
    discount: 0,
    stock: 3,
    stockMin: 1,
    specs: [
      { label: "Capacité", value: "7 kg" },
      { label: "Chargement", value: "Frontal automatique" },
      { label: "Essorage", value: "1 200 tr/min" },
      { label: "Programmes", value: "15 dont Rapide 15 min" },
      { label: "Classe énergétique", value: "A+++" },
      { label: "Dimensions", value: "59.5 × 49.5 × 85 cm" },
    ],
    images: [],
  },
  {
    name: "Nasco Cuisinière 4 Feux Gaz + Four 60 cm",
    universe: "ELECTROMENAGER",
    category: "CUISINE",
    shortDescription:
      "Cuisinière gaz 4 brûleurs neuve en inox avec grand four gaz + grill, allumage électrique et sécurité coupe-gaz. Solide et facile à nettoyer au quotidien.",
    price: 165_000,
    discount: 0,
    stock: 4,
    stockMin: 1,
    specs: [
      { label: "Foyers", value: "4 brûleurs gaz" },
      { label: "Four", value: "Four gaz + grill" },
      { label: "Largeur", value: "60 cm" },
      { label: "Allumage", value: "Électrique intégré" },
      { label: "Sécurité", value: "Thermocouple coupe-gaz" },
      { label: "Finition", value: "Inox + couvercle verre" },
    ],
    images: [],
  },
  {
    name: "Midea Micro-ondes Solo 20 L",
    universe: "ELECTROMENAGER",
    category: "PETIT_ELECTROMENAGER",
    shortDescription:
      "Four micro-ondes compact 20 litres neuf (700 W) avec 5 niveaux de puissance et fonction décongélation rapide. Simple, fiable et peu encombrant.",
    price: 58_000,
    discount: 0,
    stock: 6,
    stockMin: 2,
    specs: [
      { label: "Capacité", value: "20 Litres" },
      { label: "Puissance", value: "700 W" },
      { label: "Réglages", value: "5 niveaux + décongélation" },
      { label: "Plateau", value: "Verre tournant 25.5 cm" },
      { label: "Minuteur", value: "Jusqu'à 35 min" },
    ],
    images: [],
  },
];

export const ALL_CATALOG_PRODUCTS: SeedProduct[] = [
  ...REAL_CATALOG_PRODUCTS,
  ...APPLIANCE_CATALOG_PRODUCTS,
];
