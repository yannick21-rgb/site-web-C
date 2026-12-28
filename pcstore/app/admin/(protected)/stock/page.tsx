import { prisma } from "@/lib/db";
import NewMovementForm from "@/components/NewMovementForm";
import MovementTypeBadge from "@/components/MovementTypeBadge";
import CancelMovementButton from "@/components/CancelMovementButton";
import {
  MOVEMENT_REASON_LABELS,
  MOVEMENT_REASONS,
  MOVEMENT_TYPES,
  movementReasonLabel,
} from "@/lib/types";
import { listStockMovementOptions } from "@/lib/stock";
import Link from "next/link";
import { requirePageUser } from "@/lib/require-page";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 50;

type SearchParams = { [key: string]: string | string[] | undefined };

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function optionalDate(value: string | undefined) {
  if (!value) return undefined;
  return Number.isNaN(new Date(value).getTime()) ? undefined : value;
}

export default async function StockPage({ searchParams }: { searchParams: SearchParams }) {
  await requirePageUser(["ADMIN", "GERANT", "EMPLOYE"]);

  const filters = {
    productId: first(searchParams.productId) || undefined,
    type: first(searchParams.type) || undefined,
    reason: first(searchParams.reason) || undefined,
    from: optionalDate(first(searchParams.from)),
    to: optionalDate(first(searchParams.to)),
  };

  const total = (await listStockMovementOptions({ ...filters, limit: 1, offset: 0 })).total;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(first(searchParams.page)) || 1), pageCount);
  const offset = (page - 1) * PAGE_SIZE;

  const [products, { items }] = await Promise.all([
    prisma.product.findMany({ orderBy: { name: "asc" } }),
    listStockMovementOptions({ ...filters, limit: PAGE_SIZE, offset }),
  ]);
  const start = total === 0 ? 0 : offset + 1;
  const end = Math.min(offset + items.length, total);

  const query = (extra: Record<string, string | number>) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(filters)) if (v) sp.set(k, v);
    for (const [k, v] of Object.entries(extra)) sp.set(k, String(v));
    const s = sp.toString();
    return s ? `?${s}` : "?";
  };

  const exportParams = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) if (v) exportParams.set(k, v);
  const exportHref = `/api/stock/export${exportParams.toString() ? `?${exportParams.toString()}` : ""}`;

  return (
    <div>
      <div className="flex justify-between items-center mb-[24px] flex-wrap gap-3">
        <div>
          <h1 className="font-sora font-extrabold text-[1.5rem] uppercase tracking-tight">
            Mouvements de stock
          </h1>
          <p className="text-muted text-[0.88rem] mt-1">
            Enregistrez les entrées, sorties et ajustements avec leur motif. Le stock est recalculé avec
            chaque mouvement, et une annulation écrit toujours un mouvement inverse.
          </p>
        </div>
        <div className="flex gap-4">
          <Link href="/admin/alertes" className="text-[0.85rem] font-medium text-green hover:underline">
            Voir les alertes →
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-[380px_1fr] gap-6 items-start">
        <div className="bg-white border border-line rounded-[20px] shadow-[0_14px_40px_-28px_rgba(32,181,57,0.5)] lg:sticky lg:top-8">
          <NewMovementForm products={products} />
        </div>

        <div className="bg-white border border-line rounded-[20px] overflow-hidden shadow-[0_14px_40px_-28px_rgba(32,181,57,0.5)]">
          <div className="px-6 py-4 border-b border-line flex flex-wrap justify-between items-center gap-3">
            <h2 className="font-sora font-bold text-[1rem]">Historique</h2>
            <div className="flex items-center gap-4 text-[0.78rem] text-muted">
              <span>
                {start}–{end} sur {total} mouvement(s)
              </span>
              <a href={exportHref} className="text-green hover:underline">
                Exporter CSV
              </a>
            </div>
          </div>

          <form method="get" action="/admin/stock" className="px-6 py-4 border-b border-line grid gap-3 sm:grid-cols-2 lg:grid-cols-6 items-end">
            <div>
              <label className="block text-[0.7rem] font-semibold text-muted uppercase tracking-[0.5px] mb-1" htmlFor="f-product">
                Produit
              </label>
              <select id="f-product" name="productId" defaultValue={filters.productId ?? ""} className="field !py-2 text-[0.82rem]">
                <option value="">Tous</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                    {p.archivedAt ? " (archivé)" : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[0.7rem] font-semibold text-muted uppercase tracking-[0.5px] mb-1" htmlFor="f-type">
                Type
              </label>
              <select id="f-type" name="type" defaultValue={filters.type ?? ""} className="field !py-2 text-[0.82rem]">
                <option value="">Tous</option>
                {MOVEMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t === "ENTREE" ? "Entrée" : t === "SORTIE" ? "Sortie" : "Ajustement"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[0.7rem] font-semibold text-muted uppercase tracking-[0.5px] mb-1" htmlFor="f-reason">
                Motif
              </label>
              <select id="f-reason" name="reason" defaultValue={filters.reason ?? ""} className="field !py-2 text-[0.82rem]">
                <option value="">Tous</option>
                {MOVEMENT_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {MOVEMENT_REASON_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[0.7rem] font-semibold text-muted uppercase tracking-[0.5px] mb-1" htmlFor="f-from">
                Du
              </label>
              <input id="f-from" type="date" name="from" defaultValue={filters.from ?? ""} className="field !py-2 text-[0.82rem]" />
            </div>

            <div>
              <label className="block text-[0.7rem] font-semibold text-muted uppercase tracking-[0.5px] mb-1" htmlFor="f-to">
                Au
              </label>
              <input id="f-to" type="date" name="to" defaultValue={filters.to ?? ""} className="field !py-2 text-[0.82rem]" />
            </div>

            <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
              <button type="submit" className="btn-primary text-sm py-2 px-4">
                Filtrer
              </button>
              <Link href="/admin/stock" className="border border-line rounded-full px-4 py-2 text-[0.8rem] text-muted hover:text-green transition-colors">
                Réinitialiser
              </Link>
            </div>
          </form>

          {items.length === 0 ? (
            <div className="p-10 text-center text-muted text-[0.85rem]">
              Aucun mouvement pour ce filtre.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse">
                <thead>
                  <tr className="bg-surface-2">
                    {["Date", "Produit", "Type", "Motif", "Quantité", "Utilisateur", "Note", ""].map((h) => (
                      <th
                        key={h}
                        className="text-left text-[0.7rem] font-semibold text-muted uppercase tracking-[0.5px] px-5 py-3 border-b border-line"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map((m) => {
                    const cancelled = Boolean(m.cancelledByMovementId);
                    const isReversal = m.reason === "ANNULATION";
                    return (
                      <tr key={m.id} className="border-b border-line last:border-b-0 hover:bg-surface-2/40">
                        <td className="px-5 py-3 text-[0.78rem] text-muted whitespace-nowrap">
                          {m.createdAt.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}
                        </td>
                        <td className="px-5 py-3 text-[0.86rem]">
                          <div className="font-semibold">{m.product.name}</div>
                          <div className="text-[0.72rem] text-muted">{m.product.cpu}</div>
                        </td>
                        <td className="px-5 py-3">
                          <MovementTypeBadge type={m.type} />
                        </td>
                        <td className="px-5 py-3 text-[0.8rem]">
                          <div>{movementReasonLabel(m.reason)}</div>
                          {isReversal && m.reversalOfId && (
                            <div className="text-[0.7rem] text-muted">annule le mouvement #{m.reversalOfId.slice(-6)}</div>
                          )}
                        </td>
                        <td className="px-5 py-3 text-[0.86rem] font-semibold">
                          {m.type === "SORTIE" ? "−" : m.type === "AJUSTEMENT" && m.quantity < 0 ? "−" : "+"}
                          {Math.abs(m.quantity)}
                        </td>
                        <td className="px-5 py-3 text-[0.78rem] text-muted">
                          {m.user?.name || m.user?.email || "Système"}
                        </td>
                        <td className="px-5 py-3 text-[0.78rem] text-muted max-w-[200px]">
                          {m.note || "—"}
                          {cancelled && (
                            <div className="mt-1 text-amber">Annulé par #{m.cancelledByMovementId?.slice(-6)}</div>
                          )}
                        </td>
                        <td className="px-5 py-3">
                          {cancelled || isReversal ? (
                            <span className="text-[0.74rem] text-muted">
                              {isReversal ? "Annulation" : "Annulé"}
                            </span>
                          ) : (
                            <CancelMovementButton movementId={m.id} />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div className="px-6 py-3 border-t border-line flex flex-wrap justify-between items-center gap-3 text-[0.78rem] text-muted">
            <div>
              {page > 1 && (
                <Link href={query({ page: page - 1 })} className="text-green hover:underline mr-3">
                  Précédent
                </Link>
              )}
              {page < pageCount && (
                <Link href={query({ page: page + 1 })} className="text-green hover:underline">
                  Suivant
                </Link>
              )}
            </div>
            <div>
              Page {page} / {pageCount}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}