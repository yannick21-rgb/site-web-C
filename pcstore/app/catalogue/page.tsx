import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CatalogueClient from "@/components/CatalogueClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catalogue de PC portables à Cotonou",
  description:
    "Tous nos ordinateurs disponibles à Cotonou : gaming, bureautique, création et développement. Specs vérifiées, prix en FCFA, réservation gratuite 48h.",
  alternates: { canonical: "/catalogue" },
};

const USAGE_TO_CAT: Record<string, string> = {
  gaming: "GAMING",
  creation: "CREATION",
  bureautique: "BUREAUTIQUE",
  developpement: "DEVELOPPEMENT",
};

const BUDGET_TO_PRICE: Record<string, string> = {
  low: "low",
  mid: "mid",
  high: "high",
  ultra: "top",
};

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: { usage?: string; budget?: string };
}) {
  const products = await prisma.product.findMany({ orderBy: { price: "asc" } });
  const initialCat = (searchParams.usage && USAGE_TO_CAT[searchParams.usage]) || "all";
  const initialPrice = (searchParams.budget && BUDGET_TO_PRICE[searchParams.budget]) || "all";

  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <CatalogueClient products={products} initialCat={initialCat} initialPrice={initialPrice} />
      </main>
      <Footer />
    </div>
  );
}
