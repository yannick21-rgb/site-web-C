import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/api-auth";
import { RESERVATION_STATUSES, type ReservationStatus } from "@/lib/types";
import { applyStockMovement, notifyStockCrossing } from "@/lib/stock";

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { user, response } = await requireApiUser(["ADMIN", "GERANT"]);
  if (response) return response;

  let body: { status?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  const status = body.status as ReservationStatus;
  if (!RESERVATION_STATUSES.includes(status)) {
    return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
  }

  const existing = await prisma.reservation.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: "Réservation introuvable." }, { status: 404 });
  }

  if (status === "CONFIRMEE" && existing.status !== "CONFIRMEE") {
    try {
        const product = await prisma.product.findUnique({ where: { id: existing.productId } });
        if (!product) throw new Error("Produit introuvable.");
        if (product.stock <= 0) throw new Error("Ce produit est en rupture de stock.");

        const updated = await prisma.$transaction(async (tx) => {
          await applyStockMovement(tx, {
          productId: existing.productId,
          type: "SORTIE",
          quantity: 1,
          note: `Réservation confirmée — ${existing.clientName}`,
          userId: user!.id,
          reason: "VENTE",
        });
          return tx.reservation.update({
            where: { id: params.id },
            data: { status },
            include: { product: true },
          });
        });

        await notifyStockCrossing({
          productId: product.id,
          productName: product.name,
          previousStock: product.stock,
          nextStock: product.stock - 1,
          stockMin: product.stockMin,
          movementLabel: "Sortie de stock — réservation confirmée",
          note: `Réservation ${existing.id.slice(-6)} — ${existing.clientName}`,
        });

      return NextResponse.json(updated);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Impossible de confirmer la réservation.";
      return NextResponse.json({ error: message }, { status: 409 });
    }
  }

  const updated = await prisma.reservation.update({
    where: { id: params.id },
    data: { status },
    include: { product: true },
  });

  return NextResponse.json(updated);
}
