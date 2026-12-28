import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { MOVEMENT_REASONS, type StockMovementReason, type StockMovementType } from "@/lib/types";
import { notifyStockAlert } from "@/lib/mail";

const ALLOWED_TYPES: StockMovementType[] = ["ENTREE", "SORTIE", "AJUSTEMENT"];

function normalizeReason(reason?: string | null): StockMovementReason {
  return MOVEMENT_REASONS.includes(reason as StockMovementReason) ? (reason as StockMovementReason) : "AUTRE";
}

/**
 * Calcule l'impact d'un mouvement sur le stock.
 * - ENTREE / SORTIE : quantité saisie positive, convertie en signe.
 * - AJUSTEMENT : quantité signée (positive = ajout, negative = retrait).
 */
export function movementDelta(type: StockMovementType, quantity: number): number {
  if (!ALLOWED_TYPES.includes(type)) throw new Error("Type de mouvement invalide.");
  if (!Number.isFinite(quantity)) throw new Error("Quantité invalide.");
  if (type === "ENTREE") return Math.abs(quantity);
  if (type === "SORTIE") return -Math.abs(quantity);
  return Math.trunc(quantity);
}

/**
 * Applique un mouvement dans une transaction existante : met à jour le stock
 * du produit et écrit la ligne de historique. Les appels peuvent être chaînés
 * dans une transaction Prisma plus large.
 */
export async function applyStockMovement(
  tx: Prisma.TransactionClient,
  data: {
    productId: string;
    type: StockMovementType;
    quantity: number;
    note?: string | null;
    userId?: string | null;
    reason?: string | null;
    reversalOfId?: string | null;
    cancelledByMovementId?: string | null;
  },
) {
  const delta = movementDelta(data.type, data.quantity);
  if (delta === 0) throw new Error("La quantité doit être différente de zéro.");

  const product = await tx.product.findUnique({ where: { id: data.productId } });
  if (!product) throw new Error("Produit introuvable.");

  const nextStock = product.stock + delta;
  if (nextStock < 0) throw new Error("Stock insuffisant pour cette sortie.");

  const movement = await tx.stockMovement.create({
    data: {
      productId: product.id,
      type: data.type,
      quantity: data.type === "AJUSTEMENT" ? delta : Math.abs(data.quantity),
      note: data.note?.trim() || null,
      userId: data.userId || null,
      reason: normalizeReason(data.reason),
      reversalOfId: data.reversalOfId || null,
      cancelledByMovementId: data.cancelledByMovementId || null,
    },
  });

  await tx.product.update({
    where: { id: product.id },
    data: { stock: nextStock },
  });

  return movement;
}

function movementLabel(type: StockMovementType): string {
  if (type === "ENTREE") return "Entrée de stock";
  if (type === "SORTIE") return "Sortie de stock";
  return "Ajustement";
}

/**
 * Alerte uniquement quand le mouvement fait franchir le seuil : on est passé
 * d'au-dessus du seuil à sous le seuil. Un produit déjà sous son seuil
 * ne déclenche pas de nouveau mail à chaque mouvement.
 */
export async function notifyStockCrossing(info: {
  productId: string;
  productName: string;
  previousStock: number;
  nextStock: number;
  stockMin: number;
  movementLabel: string;
  note?: string | null;
}): Promise<void> {
  if (info.nextStock > info.stockMin) return;
  const crossedFromAbove = info.previousStock > info.stockMin;
  const droppedFromExactlyAtMin = info.previousStock === info.stockMin && info.nextStock < info.stockMin;
  if (!crossedFromAbove && !droppedFromExactlyAtMin) return;

  const result = await notifyStockAlert({
    productName: info.productName,
    previousStock: info.previousStock,
    nextStock: info.nextStock,
    stockMin: info.stockMin,
    movementLabel: info.movementLabel,
    note: info.note,
  });
  if (!result.ok) console.warn("[STOCK] alerte de stock non envoyée:", info.productName, result.mode);
}

export async function recordStockMovement(data: {
  productId: string;
  type: StockMovementType;
  quantity: number;
  note?: string | null;
  userId?: string | null;
  reason?: string | null;
}) {
  const result = await prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({ where: { id: data.productId } });
    if (!product) throw new Error("Produit introuvable.");

    const movement = await applyStockMovement(tx, data);

    return {
      movement,
      alert: {
        productId: product.id,
        productName: product.name,
        previousStock: product.stock,
        nextStock: product.stock + movementDelta(data.type, data.quantity),
        stockMin: product.stockMin,
        movementLabel: movementLabel(data.type),
        note: data.note?.trim() || null,
      },
    };
  });

  await notifyStockCrossing(result.alert);
  return result.movement;
}

export type StockMovementFilters = {
  productId?: string;
  type?: string;
  reason?: string;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
};

/** Journal de stock filtré et paginé — partagé par la page et l'export CSV. */
export async function listStockMovementOptions(filters: StockMovementFilters) {
  const limit = Math.max(1, filters.limit ?? 50);
  const offset = Math.max(0, filters.offset ?? 0);

  const where: Prisma.StockMovementWhereInput = {};
  if (filters.productId) where.productId = filters.productId;
  if (filters.type) where.type = filters.type;
  if (filters.reason) where.reason = filters.reason;

  const range: { gte?: Date; lte?: Date } = {};
  if (filters.from) {
    const d = new Date(filters.from);
    if (Number.isNaN(d.getTime())) throw new Error("Date de début invalide.");
    range.gte = d;
  }
  if (filters.to) {
    const d = new Date(filters.to);
    if (Number.isNaN(d.getTime())) throw new Error("Date de fin invalide.");
    d.setHours(23, 59, 59, 999);
    range.lte = d;
  }
  if (range.gte || range.lte) where.createdAt = range;

  const [items, total] = await Promise.all([
    prisma.stockMovement.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
      include: { product: true, user: true },
    }),
    prisma.stockMovement.count({ where }),
  ]);

  return { items, total };
}

/**
 * Annule un mouvement en écrivant le mouvement inverse. L'original n'est jamais
 * modifié ni supprimé : l'historique reste complet et traçable.
 */
export async function cancelStockMovement(data: {
  movementId: string;
  userId: string;
  note?: string | null;
}) {
  const original = await prisma.stockMovement.findUnique({
    where: { id: data.movementId },
    include: { product: true },
  });
  if (!original) throw new Error("Mouvement introuvable.");
  if (original.reason === "ANNULATION") {
    throw new Error("Ce mouvement est déjà une annulation : annule le mouvement d'origine.");
  }
  if (original.cancelledByMovementId) throw new Error("Ce mouvement a déjà été annulé.");

  const product = await prisma.product.findUnique({ where: { id: original.productId } });
  if (!product) throw new Error("Produit introuvable.");

  const inverseType: StockMovementType =
    original.type === "ENTREE" ? "SORTIE" : original.type === "SORTIE" ? "ENTREE" : "AJUSTEMENT";
  const inverseQuantity = original.type === "AJUSTEMENT" ? -original.quantity : original.quantity;

  const inverse = await prisma.$transaction(async (tx) => {
    const created = await applyStockMovement(tx, {
      productId: original.productId,
      type: inverseType,
      quantity: inverseQuantity,
      note: `Annulation du mouvement ${original.id.slice(-6)}${data.note?.trim() ? ` — ${data.note.trim()}` : ""}`,
      userId: data.userId,
      reason: "ANNULATION",
      reversalOfId: original.id,
    });
    await tx.stockMovement.update({
      where: { id: original.id },
      data: { cancelledByMovementId: created.id },
    });
    return created;
  });

  const inverseEffect =
    inverseType === "ENTREE" ? inverse.quantity : inverseType === "SORTIE" ? -inverse.quantity : inverse.quantity;

  await notifyStockCrossing({
    productId: product.id,
    productName: product.name,
    previousStock: product.stock,
    nextStock: product.stock + inverseEffect,
    stockMin: product.stockMin,
    movementLabel: `Annulation — ${original.type}`,
    note: `Annulation du mouvement ${original.id.slice(-6)}`,
  });

  return { original, inverse };
}