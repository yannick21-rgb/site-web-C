import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/api-auth";
import { recordStockMovement } from "@/lib/stock";
import { MOVEMENT_TYPES, MOVEMENT_REASONS, type StockMovementReason, type StockMovementType } from "@/lib/types";

export async function GET() {
  const { response } = await requireApiUser();
  if (response) return response;

  const movements = await prisma.stockMovement.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { product: true, user: true },
  });

  return NextResponse.json(movements);
}

export async function POST(request: Request) {
  const { user, response } = await requireApiUser(["ADMIN", "GERANT", "EMPLOYE"]);
  if (response) return response;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  const { productId, type, quantity, note, reason } = body;

  if (typeof productId !== "string" || !productId) {
    return NextResponse.json({ error: "Produit requis." }, { status: 400 });
  }
  if (typeof type !== "string" || !MOVEMENT_TYPES.includes(type as StockMovementType)) {
    return NextResponse.json({ error: "Type de mouvement invalide." }, { status: 400 });
  }
  if (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity === 0) {
    return NextResponse.json({ error: "Quantité invalide." }, { status: 400 });
  }
  if (typeof note !== "undefined" && note !== null && typeof note !== "string") {
    return NextResponse.json({ error: "Note invalide." }, { status: 400 });
  }

  try {
    const normalizedReason =
      typeof reason === "string" && MOVEMENT_REASONS.includes(reason as StockMovementReason)
        ? (reason as StockMovementReason)
        : "AUTRE";

    const movement = await recordStockMovement({
      productId,
      type: type as StockMovementType,
      quantity,
      note: typeof note === "string" ? note : null,
      userId: user!.id,
      reason: normalizedReason,
    });
    return NextResponse.json(movement, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Impossible d'enregistrer le mouvement.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}