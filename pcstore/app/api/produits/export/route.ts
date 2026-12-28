import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/api-auth";
import { CATEGORY_LABELS } from "@/lib/format";
import type { Category } from "@/lib/types";
import { csvResponse } from "@/lib/csv";

/** Export CSV du stock courant (tous les produits, y compris archivés). */
export async function GET() {
  const { response } = await requireApiUser(["ADMIN", "GERANT"]);
  if (response) return response;

  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { movements: true } } },
  });

  return csvResponse(
    `stock-${new Date().toISOString().slice(0, 10)}.csv`,
    ["Produit", "Catégorie", "Prix", "Stock", "Seuil", "Statut", "Mouvements", "Archivé le"],
    products.map((p) => [
      p.name,
      CATEGORY_LABELS[p.category as Category] ?? p.category,
      p.price,
      p.stock,
      p.stockMin,
      p.archivedAt ? "Archivé" : "Actif",
      p._count.movements,
      p.archivedAt ? p.archivedAt.toISOString() : "",
    ]),
  );
}