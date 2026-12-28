import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api-auth";
import { listStockMovementOptions } from "@/lib/stock";
import { movementReasonLabel } from "@/lib/types";
import { csvResponse } from "@/lib/csv";

/** Export CSV du journal de stock, avec les mêmes filtres que la page. */
export async function GET(request: Request) {
  const { response } = await requireApiUser();
  if (response) return response;

  const q = new URL(request.url).searchParams;

  try {
    const { items } = await listStockMovementOptions({
      productId: q.get("productId") || undefined,
      type: q.get("type") || undefined,
      reason: q.get("reason") || undefined,
      from: q.get("from") || undefined,
      to: q.get("to") || undefined,
      limit: 100000,
      offset: 0,
    });

    return csvResponse(
      `journal-stock-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Date", "ID", "Produit", "Type", "Motif", "Quantité", "Utilisateur", "Note", "Réf. annulation"],
      items.map((m) => [
        m.createdAt.toISOString(),
        m.id,
        m.product.name,
        m.type,
        movementReasonLabel(m.reason),
        m.quantity,
        m.user?.name || m.user?.email || "Système",
        m.note || "",
        m.reversalOfId || m.cancelledByMovementId || "",
      ]),
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Export impossible." },
      { status: 400 },
    );
  }
}