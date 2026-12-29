import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await prisma.product.findMany({
    where: { archivedAt: null },
    select: { id: true, updatedAt: true },
  });

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: site.url, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/catalogue`, changeFrequency: "daily", priority: 0.9 },
    { url: `${site.url}/services`, changeFrequency: "weekly", priority: 0.85 },
    { url: `${site.url}/garantie`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${site.url}/retrait-livraison`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${site.url}/paiement`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${site.url}/faq`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${site.url}/a-propos`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${site.url}/mentions-legales`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${site.url}/cgv`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${site.url}/confidentialite`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${site.url}/cookies`, changeFrequency: "yearly", priority: 0.2 },
  ];

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${site.url}/produits/${p.id}`,
    lastModified: p.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...productRoutes];
}
