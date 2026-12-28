import Link from "next/link";
import { prisma } from "@/lib/db";
import StockBadge from "@/components/StockBadge";
import { requirePageUser } from "@/lib/require-page";

export const dynamic = "force-dynamic";

export default async function AlertsPage() {
  await requirePageUser(["ADMIN", "GERANT", "EMPLOYE"]);

  const products = await prisma.product.findMany({ where: { archivedAt: null }, orderBy: { stock: "asc" } });
  const alerts = products.filter((p) => p.stock <= p.stockMin);

  return (
    <div>
      <div className="flex justify-between items-center mb-[24px] flex-wrap gap-3">
        <div>
          <h1 className="font-sora font-extrabold text-[1.5rem] uppercase tracking-tight">
            Alertes stock
          </h1>
          <p className="text-muted text-[0.88rem] mt-1">
            Produits dont la quantité est à ou sous le seuil d&apos;alerte.
          </p>
        </div>
        <Link href="/admin/stock" className="btn-primary text-sm py-2.5 px-5">
          Enregistrer une entrée
        </Link>
      </div>

      {alerts.length === 0 ? (
        <div className="bg-white border border-line rounded-[20px] p-12 text-center">
          <div className="text-4xl mb-3">✅</div>
          <h2 className="font-sora font-bold text-lg mb-1">Tout est à jour</h2>
          <p className="text-muted text-[0.88rem]">
            Aucun produit n&apos;est actuellement sous son seuil.
          </p>
        </div>
      ) : (
        <div className="bg-white border border-line rounded-[20px] overflow-hidden shadow-[0_14px_40px_-28px_rgba(32,181,57,0.5)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse">
              <thead>
                <tr className="bg-surface-2">
                  {["Produit", "Stock actuel", "Seuil", "Écart", "Actions"].map((h) => (
                    <th key={h} className="text-left text-[0.7rem] font-semibold text-muted uppercase tracking-[0.5px] px-5 py-3 border-b border-line">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {alerts.map((p) => (
                  <tr key={p.id} className="border-b border-line last:border-b-0">
                    <td className="px-5 py-4 text-[0.9rem]">
                      <div className="font-semibold">{p.name}</div>
                      <div className="text-[0.76rem] text-muted">{p.cpu} · {p.ram}</div>
                    </td>
                    <td className="px-5 py-4"><StockBadge stock={p.stock} stockMin={p.stockMin} /></td>
                    <td className="px-5 py-4 text-[0.85rem] text-muted">{p.stockMin}</td>
                    <td className="px-5 py-4 text-[0.85rem] font-semibold text-red">
                      {p.stock - p.stockMin >= 0 ? "0" : p.stock - p.stockMin}
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        href="/admin/stock"
                        className="bg-white border border-line rounded-full px-4 py-2 text-[0.78rem] font-medium text-muted hover:border-green hover:text-green transition-colors"
                      >
                        Corriger le stock
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}