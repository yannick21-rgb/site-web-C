import { PrismaClient } from "@prisma/client";
import {
  ALL_CATALOG_PRODUCTS,
  APPLIANCE_CATALOG_PRODUCTS,
  LEGACY_DEMO_PRODUCT_NAMES,
  type SeedProduct,
} from "../lib/catalog-seed";
import { stringifySpecsJson } from "../lib/format";

const prisma = new PrismaClient();

function toCreateData(p: SeedProduct) {
  return {
    name: p.name,
    universe: p.universe,
    category: p.category,
    shortDescription: p.shortDescription,
    price: p.price,
    discount: p.discount,
    stock: p.stock,
    stockMin: p.stockMin,
    cpu: p.cpu ?? "",
    gpu: p.gpu ?? "",
    ram: p.ram ?? "",
    storage: p.storage ?? "",
    screen: p.screen ?? "",
    connectivity: p.connectivity ?? "",
    battery: p.battery ?? "",
    weight: p.weight ?? "",
    specsJson: p.specs ? stringifySpecsJson(p.specs) : "",
    images: p.images.join("\n"),
  };
}

async function insertProducts(items: SeedProduct[]) {
  for (const p of items) {
    const created = await prisma.product.create({
      data: toCreateData(p),
    });
    if (created.stock > 0) {
      await prisma.stockMovement.create({
        data: {
          productId: created.id,
          type: "ENTREE",
          quantity: created.stock,
          reason: "INVENTAIRE",
          note: "Stock initial",
        },
      });
    }
  }
}

async function main() {
  const existing = await prisma.product.findMany({
    select: { id: true, name: true, universe: true },
  });

  if (existing.length === 0) {
    await insertProducts(ALL_CATALOG_PRODUCTS);
    console.log(
      `[ensure-products] ${ALL_CATALOG_PRODUCTS.length} produits réels insérés (Informatique + Électroménager).`,
    );
    return;
  }

  const legacySet = new Set<string>(LEGACY_DEMO_PRODUCT_NAMES);
  const onlyLegacyDemo = existing.every((p) => legacySet.has(p.name));
  const reservationCount = await prisma.reservation.count();

  if (onlyLegacyDemo && reservationCount === 0) {
    console.log("[ensure-products] Remplacement de l'ancien catalogue de démo...");
    await prisma.stockMovement.deleteMany();
    await prisma.product.deleteMany();
    await insertProducts(ALL_CATALOG_PRODUCTS);
    console.log(`[ensure-products] ${ALL_CATALOG_PRODUCTS.length} produits réels insérés.`);
    return;
  }

  // Si seuls des PC existent encore, ajouter le rayon Électroménager sans toucher aux PC existants.
  const hasAppliances = existing.some((p) => p.universe === "ELECTROMENAGER");
  if (!hasAppliances) {
    await insertProducts(APPLIANCE_CATALOG_PRODUCTS);
    console.log(
      `[ensure-products] ${APPLIANCE_CATALOG_PRODUCTS.length} appareils électroménagers ajoutés.`,
    );
    return;
  }

  console.log(`[ensure-products] ${existing.length} produit(s) déjà présent(s) : rien à faire.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
