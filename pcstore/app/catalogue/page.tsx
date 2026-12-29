import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { site } from "@/lib/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CatalogueClient from "@/components/CatalogueClient";
import { findUsage, usageToCategory } from "@/lib/usages";
import { CATEGORIES, universeForCategory, type Category, type Universe } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const title = "Catalogue Informatique & Électroménager à Cotonou | CAPIE GROUP";
  const description =
    "Ordinateurs portables neufs et appareils électroménagers (climatiseurs, réfrigérateurs, TV, machines à laver, cuisine) disponibles à Cotonou. Specs vérifiées, prix en FCFA, garantie 12 mois.";

  return {
    title,
    description,
    alternates: { canonical: "/catalogue" },
    openGraph: {
      type: "website",
      url: `${site.url}/catalogue`,
      title,
      siteName: site.name,
      description,
      images: [
        {
          url: "/og-cover.png",
          width: 1200,
          height: 630,
          alt: "CAPIE GROUP — Informatique, Électroménager & Services à Cotonou",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-cover.png"],
    },
  };
}

const BUDGET_TO_PRICE: Record<string, string> = {
  low: "low",
  mid: "mid",
  high: "high",
  top: "top",
  ultra: "top",
};

function parseUniverse(raw?: string): "all" | Universe {
  if (!raw) return "all";
  const up = raw.toUpperCase();
  if (up === "INFORMATIQUE" || up === "PC") return "INFORMATIQUE";
  if (up === "ELECTROMENAGER" || up === "ELECTRO") return "ELECTROMENAGER";
  return "all";
}

function parseCategory(raw?: string): Category | null {
  if (!raw) return null;
  const up = raw.toUpperCase();
  return CATEGORIES.includes(up as Category) ? (up as Category) : null;
}

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: { univers?: string; cat?: string; usage?: string; budget?: string };
}) {
  const products = await prisma.product.findMany({
    where: { archivedAt: null },
    orderBy: { price: "asc" },
  });

  const catalogJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Catalogue Informatique & Électroménager à Cotonou",
    description:
      "Ordinateurs portables neufs et appareils électroménagers disponibles à Cotonou chez CAPIE GROUP.",
    url: `${site.url}/catalogue`,
    isPartOf: { "@id": `${site.url}#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: products.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
        url: `${site.url}/produits/${p.id}`,
      })),
    },
  };

  const directCat = parseCategory(searchParams.cat);
  const usageCat = usageToCategory(searchParams.usage);
  const initialCat = directCat ?? usageCat ?? "all";
  let initialUniverse = parseUniverse(searchParams.univers);
  if (initialUniverse === "all" && initialCat !== "all") {
    initialUniverse = universeForCategory(initialCat);
  }
  const initialPrice = (searchParams.budget && BUDGET_TO_PRICE[searchParams.budget]) || "all";
  const usageLabel = findUsage(searchParams.usage)?.label;

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(catalogJsonLd) }}
      />
      <Header />
      <main>
        <CatalogueClient
          products={products}
          initialUniverse={initialUniverse}
          initialCat={initialCat}
          initialPrice={initialPrice}
          usageLabel={usageLabel}
        />
      </main>
      <Footer />
    </div>
  );
}
