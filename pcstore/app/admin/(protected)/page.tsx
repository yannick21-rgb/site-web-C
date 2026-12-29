import Link from "next/link";
import { prisma } from "@/lib/db";
import StockBadge from "@/components/StockBadge";
import MovementTypeBadge from "@/components/MovementTypeBadge";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [products, recentMovements, weekMovements, pendingReservations, newQuotes] = await Promise.all([
    prisma.product.findMany({ where: { archivedAt: null }, orderBy: { stock: "asc" } }),
    prisma.stockMovement.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { product: true, user: true },
    }),
    prisma.stockMovement.count({ where: { createdAt: { gte: weekAgo } } }),
    prisma.reservation.count({ where: { status: "EN_ATTENTE" } }),
    prisma.serviceRequest.count({ where: { status: "NOUVEAU" } }),
  ]);

  const lowStock = products.filter((p) => p.stock <= p.stockMin);
  const totalStock = products.reduce((acc, p) => acc + p.stock, 0);

  const stats = [
    { label: "Produits actifs", value: products.length, color: "text-green", href: "/admin/produits" },
    { label: "Stock faible", value: lowStock.length, color: "text-amber", href: "/admin/alertes" },
    { label: "Réservations en attente", value: pendingReservations, color: "text-violet-deep", href: "/admin/reservations" },
    { label: "Nouveaux devis", value: newQuotes, color: "text-green", href: "/admin/devis" },
    { label: "Mouvements (7 j)", value: weekMovements, color: "text-ink", href: "/admin/stock" },
    { label: "Unités en stock", value: totalStock, color: "text-ink", href: "/admin/stock" },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-[30px] flex-wrap gap-3">
        <div>
          <h1 className="font-sora font-extrabold text-[1.5rem] uppercase tracking-tight">
            Tableau de bord
          </h1>
          <div className="text-muted text-[0.88rem] mt-1">
            Suivi du catalogue, du stock et des mouvements récents.
          </div>
        </div>
        <Link href="/admin/stock" className="btn-primary text-sm py-2.5 px-5">
          Enregistrer un mouvement
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="bg-white border border-line rounded-[18px] p-5 shadow-[0_12px_34px_-24px_rgba(32,181,57,0.45)] hover:border-green transition-colors"
          >
            <div className="text-[0.72rem] font-semibold text-muted uppercase tracking-[0.5px] mb-[10px]">
              {s.label}
            </div>
            <div className={`font-sora font-extrabold text-[1.7rem] ${s.color}`}>{s.value}</div>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
        <div className="bg-white border border-line rounded-[20px] overflow-hidden shadow-[0_14px_40px_-28px_rgba(32,181,57,0.5)]">
          <div className="px-6 py-4 border-b border-line flex justify-between items-center">
            <h2 className="font-sora font-bold text-[1rem]">Mouvements récents</h2>
            <Link href="/admin/stock" className="text-[0.8rem] font-medium text-green hover:underline">
              Tout voir
            </Link>
          </div>
          {recentMovements.length === 0 ? (
            <div className="p-8 text-center text-muted text-[0.85rem]">
              Aucun mouvement pour le moment.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse">
                <thead>
                  <tr className="bg-surface-2">
                    {["Produit", "Type", "Qté", "Utilisateur", "Date"].map((h) => (
                      <th key={h} className="text-left text-[0.7rem] font-semibold text-muted uppercase tracking-[0.5px] px-5 py-3 border-b border-line">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentMovements.map((m) => (
                    <tr key={m.id} className="border-b border-line last:border-b-0">
                      <td className="px-5 py-3 text-[0.85rem]">
                        <div className="font-semibold">{m.product.name}</div>
                        <div className="text-[0.75rem] text-muted">{m.product.cpu}</div>
                      </td>
                      <td className="px-5 py-3"><MovementTypeBadge type={m.type} /></td>
                      <td className="px-5 py-3 text-[0.85rem] font-semibold">
                        {m.type === "SORTIE" ? "−" : m.type === "AJUSTEMENT" && m.quantity < 0 ? "−" : "+"}
                        {Math.abs(m.quantity)}
                      </td>
                      <td className="px-5 py-3 text-[0.82rem] text-muted">
                        {m.user?.name || m.user?.email || "Système"}
                      </td>
                      <td className="px-5 py-3 text-[0.78rem] text-muted">
                        {m.createdAt.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white border border-line rounded-[20px] overflow-hidden shadow-[0_14px_40px_-28px_rgba(32,181,57,0.5)]">
          <div className="px-6 py-4 border-b border-line">
            <h2 className="font-sora font-bold text-[1rem]">Alertes stock</h2>
          </div>
          {lowStock.length === 0 ? (
            <div className="p-8 text-center text-muted text-[0.85rem]">
              Aucun produit sous son seuil. ✅
            </div>
          ) : (
            <div className="divide-y divide-line">
              {lowStock.map((p) => (
                <div key={p.id} className="px-6 py-4 flex justify-between items-start gap-4">
                  <div>
                    <Link href={`/admin/produits/${p.id}/modifier`} className="font-semibold text-[0.9rem] hover:text-green">
                      {p.name}
                    </Link>
                    <div className="text-[0.78rem] text-muted mt-1">
                      {p.stock} en stock · seuil {p.stockMin}
                    </div>
                  </div>
                  <StockBadge stock={p.stock} stockMin={p.stockMin} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}