import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiUser } from "@/lib/api-auth";
import {
  CATEGORIES,
  UNIVERSES,
  universeForCategory,
  type Category,
  type ProductSpec,
  type Universe,
} from "@/lib/types";
import { joinImages, stringifySpecsJson } from "@/lib/format";

function normalizeSpecs(raw: unknown): string | undefined {
  if (raw === undefined) return undefined;
  if (typeof raw === "string") return raw.trim();
  if (!Array.isArray(raw)) return "";
  const list: ProductSpec[] = [];
  for (const item of raw) {
    if (item && typeof item === "object") {
      const rec = item as Record<string, unknown>;
      if (typeof rec.label === "string" && typeof rec.value === "string") {
        list.push({ label: rec.label, value: rec.value });
      }
    }
  }
  return stringifySpecsJson(list);
}

function buildData(body: Record<string, unknown>) {
  const images =
    body.images === undefined
      ? undefined
      : joinImages(
          Array.isArray(body.images)
            ? body.images.filter((i): i is string => typeof i === "string")
            : [],
        );

  const category = body.category as Category | undefined;
  const universe: Universe | undefined =
    body.universe !== undefined && UNIVERSES.includes(body.universe as Universe)
      ? (body.universe as Universe)
      : category
        ? universeForCategory(category)
        : undefined;

  return {
    name: typeof body.name === "string" ? body.name.trim() : undefined,
    universe,
    category,
    shortDescription:
      body.shortDescription === undefined
        ? undefined
        : typeof body.shortDescription === "string"
          ? body.shortDescription.trim()
          : "",
    price: typeof body.price === "number" ? Math.round(body.price) : undefined,
    discount:
      typeof body.discount === "number"
        ? Math.min(100, Math.max(0, Math.round(body.discount)))
        : undefined,
    stock: typeof body.stock === "number" ? Math.trunc(body.stock) : undefined,
    stockMin: typeof body.stockMin === "number" ? Math.max(0, Math.trunc(body.stockMin)) : undefined,
    cpu: typeof body.cpu === "string" ? body.cpu.trim() : undefined,
    gpu: typeof body.gpu === "string" ? body.gpu.trim() : undefined,
    ram: typeof body.ram === "string" ? body.ram.trim() : undefined,
    storage: typeof body.storage === "string" ? body.storage.trim() : undefined,
    screen: typeof body.screen === "string" ? body.screen.trim() : undefined,
    connectivity: typeof body.connectivity === "string" ? body.connectivity.trim() : undefined,
    battery: typeof body.battery === "string" ? body.battery.trim() : undefined,
    weight: typeof body.weight === "string" ? body.weight.trim() : undefined,
    specsJson: normalizeSpecs(body.specs !== undefined ? body.specs : body.specsJson),
    images,
  };
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const { response } = await requireApiUser(["ADMIN", "GERANT"]);
  if (response) return response;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }

  const existing = await prisma.product.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: "Produit introuvable." }, { status: 404 });
  }

  if (
    body.price !== undefined &&
    (typeof body.price !== "number" || !Number.isFinite(body.price) || body.price <= 0)
  ) {
    return NextResponse.json({ error: "Prix invalide." }, { status: 400 });
  }
  if (body.stock !== undefined && (typeof body.stock !== "number" || body.stock < 0)) {
    return NextResponse.json({ error: "Stock invalide." }, { status: 400 });
  }
  if (body.stockMin !== undefined && (typeof body.stockMin !== "number" || body.stockMin < 0)) {
    return NextResponse.json({ error: "Stock minimum invalide." }, { status: 400 });
  }
  if (body.category && !CATEGORIES.includes(body.category as Category)) {
    return NextResponse.json({ error: "Catégorie invalide." }, { status: 400 });
  }
  if (body.universe !== undefined && !UNIVERSES.includes(body.universe as Universe)) {
    return NextResponse.json({ error: "Univers invalide." }, { status: 400 });
  }

  const archivedAtValue =
    body.archivedAt === undefined
      ? undefined
      : body.archivedAt === null
        ? null
        : new Date(String(body.archivedAt));

  if (body.archivedAt !== undefined && Number.isNaN(archivedAtValue?.getTime())) {
    return NextResponse.json({ error: "Date d'archivage invalide." }, { status: 400 });
  }

  const data = {
    ...buildData(body),
    ...(archivedAtValue !== undefined ? { archivedAt: archivedAtValue } : {}),
  };
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) delete (data as Record<string, unknown>)[k];
  }

  const stockChanged = body.stock !== undefined && Number(body.stock) !== existing.stock;

  const updated = await prisma.$transaction(async (tx) => {
    const updatedProduct = await tx.product.update({ where: { id: params.id }, data });

    if (stockChanged) {
      const delta = Number(body.stock) - existing.stock;
      await tx.stockMovement.create({
        data: {
          productId: params.id,
          type: "AJUSTEMENT",
          quantity: delta,
          note: "Ajustement depuis la fiche produit",
          reason: "AJUSTEMENT",
        },
      });
    }

    return updatedProduct;
  });

  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  const { response } = await requireApiUser(["ADMIN", "GERANT"]);
  if (response) return response;

  const existing = await prisma.product.findUnique({ where: { id: params.id } });
  if (!existing) {
    return NextResponse.json({ error: "Produit introuvable." }, { status: 404 });
  }

  const movements = await prisma.stockMovement.count({ where: { productId: params.id } });
  if (movements > 0) {
    return NextResponse.json(
      { error: "Ce produit a un historique de stock. Suppression désactivée pour conserver la traçabilité." },
      { status: 400 },
    );
  }

  await prisma.product.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
