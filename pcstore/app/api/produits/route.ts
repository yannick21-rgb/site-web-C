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

function normalizeSpecs(raw: unknown): string {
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

function validateProduct(body: Record<string, unknown>) {
  const errors: string[] = [];
  if (!body.name || typeof body.name !== "string" || !body.name.trim()) errors.push("nom");
  if (!CATEGORIES.includes(body.category as Category)) errors.push("catégorie");
  if (body.universe !== undefined && !UNIVERSES.includes(body.universe as Universe)) {
    errors.push("univers");
  }
  if (typeof body.price !== "number" || !Number.isFinite(body.price) || body.price <= 0) {
    errors.push("prix");
  }
  if (typeof body.stock !== "number" || !Number.isFinite(body.stock) || body.stock < 0) {
    errors.push("stock");
  }
  if (
    body.stockMin !== undefined &&
    (typeof body.stockMin !== "number" || !Number.isFinite(body.stockMin) || body.stockMin < 0)
  ) {
    errors.push("stock minimum");
  }
  return errors;
}

function buildData(body: Record<string, unknown>) {
  const images = Array.isArray(body.images)
    ? body.images.filter((i): i is string => typeof i === "string")
    : [];
  const category = body.category as Category;
  const universe: Universe = UNIVERSES.includes(body.universe as Universe)
    ? (body.universe as Universe)
    : universeForCategory(category);

  return {
    name: (body.name as string).trim(),
    universe,
    category,
    shortDescription: typeof body.shortDescription === "string" ? body.shortDescription.trim() : "",
    price: Math.round(body.price as number),
    discount:
      typeof body.discount === "number" ? Math.min(100, Math.max(0, Math.round(body.discount))) : 0,
    stock: Math.trunc(body.stock as number),
    stockMin: typeof body.stockMin === "number" ? Math.max(0, Math.trunc(body.stockMin)) : 1,
    cpu: typeof body.cpu === "string" ? body.cpu.trim() : "",
    gpu: typeof body.gpu === "string" ? body.gpu.trim() : "",
    ram: typeof body.ram === "string" ? body.ram.trim() : "",
    storage: typeof body.storage === "string" ? body.storage.trim() : "",
    screen: typeof body.screen === "string" ? body.screen.trim() : "",
    connectivity: typeof body.connectivity === "string" ? body.connectivity.trim() : "",
    battery: typeof body.battery === "string" ? body.battery.trim() : "",
    weight: typeof body.weight === "string" ? body.weight.trim() : "",
    specsJson: normalizeSpecs(body.specs ?? body.specsJson),
    images: joinImages(images),
  };
}

export async function GET() {
  const { response } = await requireApiUser();
  if (response) return response;

  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(products);
}

export async function POST(request: Request) {
  const { response } = await requireApiUser(["ADMIN", "GERANT"]);
  if (response) return response;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });
  }
  const errors = validateProduct(body);
  if (errors.length > 0) {
    return NextResponse.json(
      { error: `Champs obligatoires invalides : ${errors.join(", ")}.` },
      { status: 400 },
    );
  }

  const product = await prisma.$transaction(async (tx) => {
    const created = await tx.product.create({ data: buildData(body) });
    if (created.stock > 0) {
      await tx.stockMovement.create({
        data: {
          productId: created.id,
          type: "ENTREE",
          quantity: created.stock,
          note: "Stock initial",
          reason: "INVENTAIRE",
        },
      });
    }
    return created;
  });

  return NextResponse.json(product, { status: 201 });
}
