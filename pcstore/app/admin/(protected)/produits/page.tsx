import { prisma } from "@/lib/db";
import ProductsTable from "@/components/ProductsTable";
import { requirePageUser } from "@/lib/require-page";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  await requirePageUser(["ADMIN", "GERANT"]);

  const products = await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { movements: true } } },
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-[24px] flex-wrap gap-3">
        <div>
          <h1 className="font-sora font-extrabold text-[1.5rem] uppercase tracking-tight">Produits</h1>
          <p className="text-muted text-[0.88rem] mt-1">
            Catalogue, prix et quantités en stock. La modification d&apos;une quantité écrit un ajustement dans l&apos;historique.
          </p>
        </div>
        <Link href="/admin/stock" className="text-[0.85rem] font-medium text-green hover:underline">
          Gérer les mouvements de stock →
        </Link>
      </div>
      <ProductsTable products={products} />
    </div>
  );
}
