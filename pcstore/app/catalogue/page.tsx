import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { site } from "@/lib/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CatalogueClient from "@/components/CatalogueClient";
import { findUsage, usageToCategory } from "@/lib/usages";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const title = "Catalogue de PC portables à Cotonou | CAPIE GROUP";
  const description =
    "Tous nos ordinateurs disponibles à Cotonou : études, bureautique, gaming, création, développement, data, CAO et usages métiers. Specs vérifiées, prix en FCFA, paiement en boutique.";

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
          alt: "CAPIE GROUP — Ordinateurs et matériel à Cotonou",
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

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: { usage?: string; budget?: string };
}) {
  const products = await prisma.product.findMany({ where: { archivedAt: null }, orderBy: { price: "asc" } });
  const catalogJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Catalogue de PC portables à Cotonou",
    description:
      "Tous les ordinateurs disponibles à Cotonou : études, bureautique, gaming, création, développement, data, CAO et usages métiers.",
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
  const initialCat = usageToCategory(searchParams.usage) ?? "all";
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
          initialCat={initialCat}
          initialPrice={initialPrice}
          usageLabel={usageLabel}
        />
      </main>
      <Footer />
    </div>
  );
}
