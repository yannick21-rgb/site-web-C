"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Product } from "@prisma/client";
import { categoryLabel, formatPrice, productHighlights, universeLabel } from "@/lib/format";
import StockBadge from "@/components/StockBadge";

type ProductWithMovements = Product & { _count: { movements: number } };

export default function ProductsTable({ products }: { products: ProductWithMovements[] }) {
  const router = useRouter();
  const [q, setQ] = useState("");

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(q.toLowerCase())
  );

  const toggleArchive = async (p: ProductWithMovements) => {
    const archive = !p.archivedAt;
    const ok = archive
      ? confirm(`Archiver « ${p.name} » ? Il disparaîtra du catalogue public, mais restera visible ici avec son historique.`)
      : confirm(`Restaurer « ${p.name} » dans le catalogue public ?`);
    if (!ok) return;

    const res = await fetch(`/api/produits/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ archivedAt: archive ? new Date().toISOString() : null }),
    });
    if (res.ok) router.refresh();
    else {
      const data = await res.json().catch(() => null);
      alert(data?.error || "Impossible de modifier ce produit.");
    }
  };

  const remove = async (id: string, name: string) => {
    if (!confirm(`Supprimer « ${name} » ? Cette action est irréversible.`)) return;
    const res = await fetch(`/api/produits/${id}`, { method: "DELETE" });
    if (res.ok) {
      router.refresh();
    } else {
      const data = await res.json().catch(() => null);
      alert(data?.error || "Impossible de supprimer ce produit.");
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-[18px] flex-wrap gap-3">
        <input
          className="field !w-full sm:!w-[280px]"
          placeholder="Rechercher un produit..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Rechercher un produit"
        />
        <Link href="/admin/produits/nouveau" className="btn-primary text-sm py-2.5 px-6">
          + Ajouter un produit
        </Link>
      </div>

      <div className="bg-white border border-line rounded-[18px] overflow-x-auto shadow-[0_14px_40px_-28px_rgba(32,181,57,0.5)]">
        <table className="w-full min-w-[760px] border-collapse">
          <thead>
            <tr>
              {["Produit", "Catégorie", "Prix", "Stock", "Mouvements", ""].map((h) => (
                <th
                  key={h}
                  className="text-left text-[0.72rem] font-semibold text-muted uppercase tracking-[0.5px] px-5 py-3.5 border-b border-line bg-surface-2"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-b border-line last:border-b-0 hover:bg-surface-2/50">
                <td className="px-5 py-4 text-[0.88rem]">
                  <div className="font-semibold">{p.name}</div>
                  <div className="text-[0.78rem] text-muted font-medium">
                    {productHighlights(p).slice(0, 3).join(" · ") || universeLabel(p.universe)}
                  </div>
                  {p.archivedAt && <span className="badge-pill status-refused mt-1">Archivé</span>}
                </td>
                <td className="px-5 py-4 text-[0.88rem] text-muted">
                  <div>{categoryLabel(p.category)}</div>
                  <div className="text-[0.72rem] text-muted/80">{universeLabel(p.universe)}</div>
                </td>
                <td className="px-5 py-4 text-[0.88rem]">
                  {p.discount > 0 ? (
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <span className="line-through text-muted text-[0.78rem]">
                          {formatPrice(Math.round(p.price / (1 - p.discount / 100)))} F
                        </span>
                        <span className="bg-gradient-to-r from-red to-orange-500 text-white text-[0.65rem] font-bold px-1.5 py-0.5 rounded-full">
                          -{p.discount}%
                        </span>
                      </div>
                      <span className="font-bold text-green-700">{formatPrice(p.price)} F</span>
                    </div>
                  ) : (
                    <span className="font-semibold">{formatPrice(p.price)} F</span>
                  )}
                </td>
                <td className="px-5 py-4"><StockBadge stock={p.stock} stockMin={p.stockMin} />
                    <div className="text-[0.72rem] text-muted mt-1">Seuil {p.stockMin}</div>
                  </td>
                  <td className="px-5 py-4 text-[0.82rem] text-muted">
                    {p._count.movements}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <Link
                        href={`/admin/produits/${p.id}/modifier`}
                        className="bg-white border border-line rounded-full px-4 py-2 text-[0.78rem] font-medium text-muted hover:border-green hover:text-green transition-colors"
                      >
                        Modifier
                      </Link>
                      <button
                        onClick={() => toggleArchive(p)}
                        className="bg-white border border-line rounded-full px-4 py-2 text-[0.78rem] font-medium text-amber hover:border-amber hover:text-amber transition-colors cursor-pointer"
                        title={p.archivedAt ? "Restaurer dans le catalogue" : "Archiver le produit"}
                      >
                        {p.archivedAt ? "Restaurer" : "Archiver"}
                      </button>
                      <button
                        className="bg-white border border-line rounded-full px-4 py-2 text-[0.78rem] font-medium text-muted hover:border-red hover:text-red transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        onClick={() => remove(p.id, p.name)}
                        disabled={p._count.movements > 0}
                        title={p._count.movements > 0 ? "Suppression impossible : historique de stock." : "Supprimer le produit"}
                      >
                        Suppr.
                      </button>
                    </div>
                  </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-muted text-[0.85rem]">
                  Aucun produit trouvé.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}